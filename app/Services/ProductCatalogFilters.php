<?php

namespace App\Services;

use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class ProductCatalogFilters
{
    public function buildFilters(Request $request, ?Category $currentCategory = null, ?array $sortOption = null, ?Seller $seller = null): array
    {
        $rootCategories = Category::query()
            ->whereIsRoot()
            ->where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('name')
            ->get();

        $productCounts = $this->rootCategoryProductCounts($seller);

        $categories = $rootCategories->map(function (Category $category) use ($currentCategory, $productCounts, $seller) {
            $isActive = false;

            if ($currentCategory) {
                $isActive = $currentCategory->id === $category->id
                    || $currentCategory->isDescendantOf($category);
            }

            $count = (int) ($productCounts->get($category->id, 0));

            if ($seller && $count === 0) {
                return null;
            }

            $categoryPayload = CategoryResource::make($category)->resolve();

            return [
                'id' => $category->id,
                'localized_name' => $categoryPayload['name'] ?? $category->name,
                'url' => $categoryPayload['url'] ?? $category->url,
                'count' => $count,
                'active' => $isActive,
            ];
        })->filter()->values()->all();

        return [
            'categories' => $categories,
            'price' => $this->priceFilterForCategory($request, $currentCategory, $seller),
            'ratings' => $this->ratingFiltersForCategory($request, $currentCategory, $seller),
            'tags' => [
                'iPhone',
                'Tablet',
                'Smart TV',
                'Samsung',
                'Mac book',
                'Game',
                'Sport',
                'Book',
            ],
            'query' => $request->input('q'),
            'resultCount' => $this->resolveResultCount($currentCategory, $seller),
            'sortOptions' => $this->availableSortOptions($request, $sortOption),
        ];
    }

    public function applyFiltersToProducts($query, Request $request, array $filters): void
    {
        // Price filter based on explicit request params (min_price, max_price)
        $requestedMin = $request->input('min_price');
        $requestedMax = $request->input('max_price');
        $keyword = trim((string) $request->input('q', '') ?? '');

        if ($keyword !== '') {
            $pattern = '%'.str_replace('%', '\\%', $keyword).'%';
            $query->where(function ($builder) use ($pattern) {
                $builder->where('products.name', 'like', $pattern);
            });
        }

        if (is_numeric($requestedMin)) {
            $query->where('products.price', '>=', (int) $requestedMin);
        }

        if (is_numeric($requestedMax)) {
            $query->where('products.price', '<=', (int) $requestedMax);
        }

        $selectedBrands = $this->selectedBrandIds($request);

        if ($selectedBrands->isNotEmpty()) {
            $query->whereIn('products.brand_id', $selectedBrands->all());
        }

        $selectedRatings = $this->selectedRatingValues($request);
        $ratingRanges = $this->ratingRanges();

        if ($selectedRatings->isEmpty()) {
            return;
        }

        $query->where(function ($builder) use ($selectedRatings, $ratingRanges) {
            $applied = false;

            foreach ($selectedRatings as $ratingValue) {
                if (! isset($ratingRanges[$ratingValue])) {
                    continue;
                }

                $range = $ratingRanges[$ratingValue];

                $builder->orWhere(function ($subQuery) use ($range) {
                    $column = 'products.rate';

                    if ($range['min'] !== null) {
                        $subQuery->where(
                            $column,
                            $range['min_inclusive'] ? '>=' : '>',
                            $range['min']
                        );
                    }

                    if ($range['max'] !== null) {
                        $subQuery->where(
                            $column,
                            $range['max_inclusive'] ? '<=' : '<',
                            $range['max']
                        );
                    }
                });

                $applied = true;
            }

            if (! $applied) {
                $builder->whereRaw('1 = 0');
            }
        });
    }

    public function applySortingToProducts($query, ?array $sortOption = null): void
    {
        $sortOption = $sortOption ?? $this->resolveSortOption(null);
        $column = $sortOption['column'] ?? 'products.id';
        $direction = $sortOption['direction'] ?? 'desc';

        $query->orderBy($column, $direction);
    }

    public function resolveSortOption(?string $value): array
    {
        $definitions = $this->sortDefinitions();
        $fallbackKey = 'latest';
        $key = $value && isset($definitions[$value]) ? $value : $fallbackKey;

        return array_merge($definitions[$key], [
            'value' => $key,
        ]);
    }

    public function availableSortOptions(Request $request, ?array $activeSortOption = null): array
    {
        $definitions = $this->sortDefinitions();
        $activeValue = $activeSortOption['value'] ?? 'latest';
        $options = [];

        foreach ($definitions as $value => $definition) {
            $isActive = $value === $activeValue;
            $options[] = [
                'label' => $definition['label'],
                'value' => $value,
                'active' => $isActive,
                'url' => $isActive
                    ? null
                    : $this->filterUrl($request, [
                        'sort' => $value,
                        'page' => null,
                    ]),
            ];
        }

        return $options;
    }

    protected function priceFilterForCategory(Request $request, ?Category $category = null, ?Seller $seller = null): array
    {
        $bounds = $this->categoryProductAggregate($category, $seller)
            ->selectRaw('MIN(category_products.price) as min_price, MAX(category_products.price) as max_price')
            ->first();

        if (! $bounds || ($bounds->min_price === null && $bounds->max_price === null)) {
            return [
                'min' => 0,
                'max' => 0,
                'selected' => [],
                'step' => 100,
            ];
        }

        $minValue = (int) ($bounds->min_price ?? 0);
        $maxValue = (int) ($bounds->max_price ?? $minValue);
        $minValue = (int) (floor($minValue / 100) * 100);
        $maxValue = (int) (ceil($maxValue / 100) * 100);

        if ($maxValue < $minValue) {
            $maxValue = $minValue;
        }

        $requestedMin = $request->input('min_price');
        $requestedMax = $request->input('max_price');

        $hasCustomSelection = is_numeric($requestedMin) || is_numeric($requestedMax);

        $selectedMin = is_numeric($requestedMin)
            ? max($minValue, (int) $requestedMin)
            : $minValue;
        $selectedMax = is_numeric($requestedMax)
            ? min($maxValue, (int) $requestedMax)
            : $maxValue;
        $selectedMin = (int) (floor($selectedMin / 100) * 100);
        $selectedMax = (int) (ceil($selectedMax / 100) * 100);

        if ($selectedMax < $selectedMin) {
            $selectedMax = $selectedMin;
        }

        return [
            'min' => $minValue,
            'max' => $maxValue,
            'selected' => $hasCustomSelection ? [$selectedMin, $selectedMax] : [],
            'step' => 100,
        ];
    }

    protected function ratingFiltersForCategory(Request $request, ?Category $category = null, ?Seller $seller = null): array
    {
        $selectedRatings = $this->selectedRatingValues($request);
        $ratingRanges = $this->ratingRanges();
        $rateColumn = 'COALESCE(category_products.rate, 0)';

        $selectParts = [];
        $bindings = [];
        foreach ($ratingRanges as $value => $range) {
            $conditions = [];

            if ($range['min'] !== null) {
                $conditions[] = sprintf(
                    '%s %s ?',
                    $rateColumn,
                    $range['min_inclusive'] ? '>=' : '>'
                );
                $bindings[] = $range['min'];
            }

            if ($range['max'] !== null) {
                $conditions[] = sprintf(
                    '%s %s ?',
                    $rateColumn,
                    $range['max_inclusive'] ? '<=' : '<'
                );
                $bindings[] = $range['max'];
            }

            if (empty($conditions)) {
                continue;
            }

            $selectParts[] = sprintf(
                'COUNT(CASE WHEN %s THEN 1 END) as rating_%d',
                implode(' AND ', $conditions),
                $value
            );
        }

        $stats = null;

        if (! empty($selectParts)) {
            $stats = $this->categoryProductAggregate($category, $seller)
                ->selectRaw(implode(",\n", $selectParts), $bindings)
                ->first();
        }

        $ratings = [];
        foreach ([5, 4, 3, 2, 1] as $value) {
            $count = (int) ($stats?->{'rating_'.$value} ?? 0);
            $ratings[] = [
                'label' => number_format($value, 1, '.', ''),
                'value' => $value,
                'count' => $count,
                'active' => $selectedRatings->contains($value),
            ];
        }

        return $ratings;
    }

    protected function categoryProductAggregate(?Category $category = null, ?Seller $seller = null): QueryBuilder
    {
        $baseQuery = DB::table('products as products')
            ->select('products.id', 'products.price', 'products.rate')
            ->join('product_categories as pivot', 'pivot.product_id', '=', 'products.id')
            ->join('categories as assigned', 'assigned.id', '=', 'pivot.category_id')
            ->where('products.is_active', true)
            ->where('assigned.is_active', true);

        if ($category) {
            $baseQuery->whereBetween('assigned._lft', [$category->getLft(), $category->getRgt()]);
        }

        if ($seller) {
            $baseQuery->where('products.seller_id', $seller->id);
        }

        return DB::query()->fromSub(
            $baseQuery->distinct(),
            'category_products'
        );
    }

    protected function selectedRatingValues(Request $request): Collection
    {
        $raw = $request->input('ratings', []);

        // ratings=5,3 → string
        if (is_string($raw)) {
            $raw = array_filter(explode(',', $raw));
        }

        // ratings=5 → scalar
        if (is_numeric($raw)) {
            $raw = [$raw];
        }

        // Ensure array
        if (! is_array($raw)) {
            $raw = [];
        }

        return collect($raw)
            ->map(fn ($v) => (int) $v)
            ->filter(fn ($v) => $v >= 1 && $v <= 5)
            ->unique()
            ->values();
    }

    protected function selectedBrandIds(Request $request): Collection
    {
        $raw = $request->input('brand', []);

        if (is_string($raw)) {
            $raw = array_filter(explode(',', $raw));
        }

        if (is_numeric($raw)) {
            $raw = [$raw];
        }

        if (! is_array($raw)) {
            $raw = [];
        }

        return collect($raw)
            ->map(fn ($v) => is_numeric($v) ? (int) $v : null)
            ->filter(fn ($v) => $v !== null && $v > 0)
            ->unique()
            ->values();
    }

    protected function ratingRanges(): array
    {
        return [
            // 1 sao: NULL hoặc < 1.5
            1 => [
                'min' => null,
                'max' => 1.5,
                'min_inclusive' => false,
                'max_inclusive' => false,
            ],

            // 2 sao: ≥ 1.5 và < 2.5
            2 => [
                'min' => 1.5,
                'max' => 2.5,
                'min_inclusive' => true,
                'max_inclusive' => false,
            ],

            // 3 sao: ≥ 2.5 và < 3.5
            3 => [
                'min' => 2.5,
                'max' => 3.5,
                'min_inclusive' => true,
                'max_inclusive' => false,
            ],

            // 4 sao: ≥ 3.5 và < 4.5
            4 => [
                'min' => 3.5,
                'max' => 4.5,
                'min_inclusive' => true,
                'max_inclusive' => false,
            ],

            // 5 sao: ≥ 4.5 và ≤ 5
            5 => [
                'min' => 4.5,
                'max' => 5,
                'min_inclusive' => true,
                'max_inclusive' => true,
            ],
        ];
    }

    protected function resolveResultCount(?Category $category = null, ?Seller $seller = null): int
    {
        $query = Product::query()
            ->where('is_active', true);

        if ($seller) {
            $query->where('seller_id', $seller->id);
        }

        if ($category) {
            $query->whereHas('categories', function ($builder) use ($category) {
                $builder->whereBetween('categories._lft', [$category->getLft(), $category->getRgt()]);
            });
        }

        return (int) $query->count();
    }

    protected function sortDefinitions(): array
    {
        return [
            'latest' => [
                'label' => 'Latest',
                'column' => 'products.id',
                'direction' => 'desc',
            ],
            'oldest' => [
                'label' => 'Oldest',
                'column' => 'products.id',
                'direction' => 'asc',
            ],
            'price-asc' => [
                'label' => 'Price: low to high',
                'column' => 'products.price',
                'direction' => 'asc',
            ],
            'price-desc' => [
                'label' => 'Price: high to low',
                'column' => 'products.price',
                'direction' => 'desc',
            ],
            'name-asc' => [
                'label' => 'Name: A - Z',
                'column' => 'products.name',
                'direction' => 'asc',
            ],
            'name-desc' => [
                'label' => 'Name: Z - A',
                'column' => 'products.name',
                'direction' => 'desc',
            ],
            'rating-asc' => [
                'label' => 'Rating: low to high',
                'column' => 'products.rate',
                'direction' => 'asc',
            ],
            'rating-desc' => [
                'label' => 'Rating: high to low',
                'column' => 'products.rate',
                'direction' => 'desc',
            ],
        ];
    }

    protected function filterUrl(Request $request, array $overrides = []): string
    {
        $query = array_merge(
            Arr::except($request->query(), ['page']),
            $overrides
        );

        if (array_key_exists('page', $query) && $query['page'] === null) {
            unset($query['page']);
        }

        $cleanQuery = [];
        foreach ($query as $key => $value) {
            if ($value === null) {
                continue;
            }

            if (is_array($value) && empty($value)) {
                continue;
            }

            if ($value === '') {
                continue;
            }

            $cleanQuery[$key] = $value;
        }

        $queryString = Arr::query($cleanQuery);

        return $request->url().($queryString ? '?'.$queryString : '');
    }

    protected function rootCategoryProductCounts(?Seller $seller = null): Collection
    {
        return DB::table('categories as root')
            ->selectRaw('root.id as root_id, COUNT(DISTINCT products.id) as aggregate')
            ->leftJoin('categories as child', function ($join) {
                $join->on('child._lft', '>=', 'root._lft')
                    ->on('child._rgt', '<=', 'root._rgt');
            })
            ->leftJoin('product_categories as pc', 'pc.category_id', '=', 'child.id')
            ->leftJoin('products', function ($join) use ($seller) {
                $join->on('products.id', '=', 'pc.product_id')
                    ->where('products.is_active', true);

                if ($seller) {
                    $join->where('products.seller_id', $seller->id);
                }
            })
            ->whereNull('root.parent_id')
            ->where('root.is_active', true)
            ->groupBy('root.id')
            ->pluck('aggregate', 'root_id');
    }
}
