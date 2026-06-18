<?php

namespace App\Services\CatalogFilters;

use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Support\Collection;

class CategoryFilterGroup
{
    public function build(?Category $category, string $pageType = 'category'): array
    {
        if ($category === null) {
            return [
                'id' => 'categories',
                'label' => 'Categories',
                'type' => 'tree',
                'active' => false,
                'options' => $this->rootCategories(),
                'selected' => [],
            ];
        }

        if ($pageType === 'search') {
            return [
                'id' => 'categories',
                'label' => 'Categories',
                'type' => 'tree',
                'active' => false,
                'options' => $this->rootCategories($category->id),
                'selected' => [$category->id],
            ];
        }

        $children = $this->currentCategoryChildren($category);

        if (! empty($children)) {
            return [
                'id' => 'categories',
                'label' => 'Categories',
                'type' => 'tree',
                'active' => false,
                'options' => $children,
                'selected' => [],
            ];
        }

        return [
            'id' => 'categories',
            'label' => 'Categories',
            'type' => 'tree',
            'active' => true,
            'options' => $this->siblingCategories($category),
            'selected' => [$category->id],
        ];
    }

    private function currentCategoryChildren(Category $category): array
    {
        $children = $category->children()
            ->where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('name')
            ->get();

        return $this->formatCategoryOptions($children);
    }

    private function siblingCategories(Category $category): array
    {
        $query = $category->parent
            ? $category->parent->children()
            : Category::query()->whereNull('parent_id');

        $siblings = $query
            ->where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('name')
            ->get();

        return $this->formatCategoryOptions($siblings, $category->id);
    }

    private function rootCategories(?int $selectedId = null): array
    {
        $categories = Category::query()
            ->whereNull('parent_id')
            ->where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('name')
            ->get();

        return $this->formatCategoryOptions($categories, $selectedId);
    }

    private function formatCategoryOptions(Collection $categories, ?int $selectedId = null): array
    {
        return $categories->map(function (Category $category) use ($selectedId) {
            $categoryPayload = CategoryResource::make($category)->resolve();

            return [
                'value' => $category->id,
                'label' => $categoryPayload['name'] ?? $category->name,
                'active' => $category->id === $selectedId,
                'url' => $categoryPayload['url'] ?? $category->url,
            ];
        })->values()->all();
    }
}
