<?php

namespace App\Support\Breadcrumbs;

use App\Http\Resources\CategoryResource;
use App\Http\Resources\ProductCardResource;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\Seller;

class BreadcrumbBuilder
{
    public function forCategory(Category $category): array
    {
        $label = $this->resolveCategoryLabel($category) ?? $category->name ?? 'Category';

        return array_merge($this->homepage(), [
            [
                'label' => trim((string) $label) ?: 'Category',
                'href' => null,
            ],
        ]);
    }

    public function forProduct(Product $product): array
    {
        $trail = [];

        $category = $this->resolveProductCategory($product);
        if ($category) {
            $trail = $this->mapCategoryNodes($this->ancestorsAndSelf($category), false);
        }

        if ($product->brand) {
            $trail[] = [
                'label' => $product->brand->name,
                'href' => route('brands.show', [
                    'slug' => $product->brand->slug,
                    'id' => $product->brand->id,
                ]),
            ];
        }

        $trail[] = [
            'label' => $this->resolveProductLabel($product),
            'href' => null,
        ];

        return array_merge($this->homepage(), $trail);
    }

    public function forBrand(Brand $brand): array
    {
        return array_merge($this->homepage(), [
            [
                'label' => $brand->name,
                'href' => null,
            ],
        ]);
    }

    public function homepage(): array
    {
        return [
            [
                'label' => 'Home',
                'href' => route('home'),
            ],
        ];
    }

    public function forSeller(Seller $seller): array
    {
        return array_merge($this->homepage(), [
            [
                'label' => 'Store',
                'href' => route('stores.index'),
            ],
            [
                'label' => 'Store details',
                'href' => null,
            ],
        ]);
    }

    private function ancestorsAndSelf(Category $category)
    {
        return Category::query()->ancestorsAndSelf($category->getKey());
    }

    private function mapCategoryNodes(iterable $categories, $isLast = true): array
    {
        $items = collect($categories)
            ->filter()
            ->map(function (Category $category) {
                $label = $this->resolveCategoryLabel($category);

                if (! is_string($label) || trim($label) === '') {
                    return null;
                }

                return [
                    'model' => $category,
                    'label' => trim($label),
                ];
            })
            ->filter()
            ->values();

        $total = $items->count();

        return $items
            ->map(function ($entry, $index) use ($total, $isLast) {
                /** @var Category $category */
                $category = $entry['model'];
                $label = $entry['label'];

                $checkIsLast = $isLast && $index === $total - 1;

                return [
                    'label' => $label,
                    'href' => $checkIsLast
                        ? null
                        : route('products.index', [
                            'slug' => $category->slug,
                            'id' => $category->id,
                        ]),
                ];
            })
            ->all();
    }

    private function resolveProductCategory(Product $product): ?Category
    {
        $categories = collect($product->categories ?? []);

        if ($categories->isEmpty()) {
            return null;
        }

        return $categories->firstWhere('pivot.is_primary', true) ?? $categories->first();
    }

    private function resolveProductLabel(Product $product): string
    {
        $payload = ProductCardResource::make($product)->resolve();
        $label = $payload['name'] ?? $product->name ?? 'Product';

        return trim((string) $label) ?: 'Product';
    }

    private function resolveCategoryLabel(Category $category): ?string
    {
        $payload = CategoryResource::make($category)->resolve();
        $label = $payload['name'] ?? $category->name;

        return $label ? trim((string) $label) : null;
    }
}
