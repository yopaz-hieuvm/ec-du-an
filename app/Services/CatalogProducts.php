<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;

class CatalogProducts
{
    public function __construct(private ProductCatalogFilters $filterBuilder) {}

    public function paginate(
        Request $request,
        array $filters,
        ?array $sortOption = null,
        ?Category $category = null,
        ?Seller $seller = null
    ): LengthAwarePaginator {
        $perPage = $this->resolvePerPage($request);

        $query = Product::query()->withDefault()
            ->active();

        if ($seller) {
            $query->where('seller_id', $seller->id);
        }

        $this->applyCategoryFilter($query, $category);
        $this->applyKeywordFilter($query, $filters);
        $this->applyPriceFilter($query, $filters);
        $this->applyBrandFilter($query, $filters);
        $this->applyRatingFilter($query, $filters);

        $this->filterBuilder->applySortingToProducts($query, $sortOption);

        $paginator = $query
            ->paginate($perPage)
            ->appends($request->query());

        return $paginator;
    }

    private function applyCategoryFilter($query, ?Category $category): void
    {
        if ($category === null) {
            return;
        }

        $left = (int) ($category->_lft ?? 0);
        $right = (int) ($category->_rgt ?? 0);

        if ($left === 0 || $right === 0) {
            return;
        }

        $query->whereHas('categories', function ($builder) use ($left, $right) {
            $builder->whereBetween('categories._lft', [$left, $right]);
        });
    }

    private function applyKeywordFilter($query, array $filters): void
    {
        $keyword = $this->resolveKeywordValue($filters);

        if ($keyword === null) {
            return;
        }

        $pattern = '%'.str_replace('%', '\\%', $keyword).'%';

        $query->where(function ($builder) use ($pattern) {
            $builder->where('products.name', 'like', $pattern);
        });
    }

    private function applyPriceFilter($query, array $filters): void
    {
        $group = $this->findGroup($filters, 'price');
        $selected = $group['selected'] ?? null;

        if (! is_array($selected)) {
            return;
        }

        $min = $selected['min'] ?? null;
        $max = $selected['max'] ?? null;

        if (is_numeric($min)) {
            $query->where('products.price', '>=', (int) $min);
        }

        if (is_numeric($max)) {
            $query->where('products.price', '<=', (int) $max);
        }
    }

    private function applyBrandFilter($query, array $filters): void
    {
        $group = $this->findGroup($filters, 'brand');
        $brandIds = $this->normalizeNumericSelection($group['selected'] ?? null);

        if (empty($brandIds)) {
            return;
        }

        $query->whereIn('products.brand_id', $brandIds);
    }

    private function applyRatingFilter($query, array $filters): void
    {
        $group = $this->findGroup($filters, 'rating');
        $value = $group['selected'] ?? null;
        $rating = is_numeric($value) ? (int) $value : null;

        if ($rating === null) {
            return;
        }

        $range = $this->ratingRanges()[$rating] ?? null;

        if ($range === null) {
            return;
        }

        $column = 'products.rate';

        $query->where(function ($builder) use ($column, $range) {
            if ($range['min'] !== null) {
                $builder->where(
                    $column,
                    $range['min_inclusive'] ? '>=' : '>',
                    $range['min']
                );
            }

            if ($range['max'] !== null) {
                $builder->where(
                    $column,
                    $range['max_inclusive'] ? '<=' : '<',
                    $range['max']
                );
            }
        });
    }

    private function findGroup(array $filters, string $id): ?array
    {
        foreach ($filters['groups'] ?? [] as $group) {
            if (($group['id'] ?? null) === $id) {
                return $group;
            }
        }

        return null;
    }

    private function normalizeNumericSelection(mixed $selection): array
    {
        if ($selection === null) {
            return [];
        }

        $values = is_array($selection) ? $selection : [$selection];
        $normalized = [];

        foreach ($values as $value) {
            if (is_numeric($value)) {
                $normalized[] = (int) $value;
            }
        }

        return array_values(array_unique($normalized));
    }

    private function resolveKeywordValue(array $filters): ?string
    {
        $raw = $filters['q'] ?? $filters['query'] ?? null;

        foreach (['q', 'query'] as $groupId) {
            if ($raw !== null) {
                break;
            }

            $group = $this->findGroup($filters, $groupId);
            $raw = $group['selected'] ?? null;
        }

        $value = trim((string) ($raw ?? ''));

        return $value === '' ? null : $value;
    }

    private function ratingRanges(): array
    {
        return [
            1 => [
                'min' => null,
                'max' => 1.5,
                'min_inclusive' => false,
                'max_inclusive' => false,
            ],
            2 => [
                'min' => 1.5,
                'max' => 2.5,
                'min_inclusive' => true,
                'max_inclusive' => false,
            ],
            3 => [
                'min' => 2.5,
                'max' => 3.5,
                'min_inclusive' => true,
                'max_inclusive' => false,
            ],
            4 => [
                'min' => 3.5,
                'max' => 4.5,
                'min_inclusive' => true,
                'max_inclusive' => false,
            ],
            5 => [
                'min' => 4.5,
                'max' => 5,
                'min_inclusive' => true,
                'max_inclusive' => true,
            ],
        ];
    }

    private function resolvePerPage(Request $request): int
    {
        // $perPage = (int) $request->query('per_page', 40);
        // $perPage = max(40, min($perPage, 100));
        $perPage = 40;

        return $perPage;
    }
}
