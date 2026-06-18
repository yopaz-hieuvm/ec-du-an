<?php

namespace App\Services;

use App\Models\Category;
use App\Services\CatalogFilters\AttributeFilterGroup;
use App\Services\CatalogFilters\BrandFilterGroup;
use App\Services\CatalogFilters\CategoryFilterGroup;
use App\Services\CatalogFilters\KeywordFilterGroup;
use App\Services\CatalogFilters\PriceFilterGroup;
use App\Services\CatalogFilters\RatingFilterGroup;
use Illuminate\Http\Request;

class CatalogFilters
{
    public function __construct(
        private CategoryFilterGroup $categoryFilter,
        private BrandFilterGroup $brandFilter,
        private KeywordFilterGroup $keywordFilter,
        private PriceFilterGroup $priceFilter,
        private RatingFilterGroup $ratingFilter,
        private AttributeFilterGroup $attributeFilter,
    ) {}

    public function make(Request $request, ?Category $category, string $pageType = 'category'): array
    {
        $groups = $this->filterGroups($request, $category, $pageType);
        $activeFilters = $this->resolveActiveFilters($groups);

        $normalizedQuery = $this->normalizeSearchQuery($request->input('q'));

        return [
            'groups' => $groups,
            'activeFilters' => $activeFilters,
            'hasActiveFilters' => ! empty($activeFilters),
            'filterKeys' => $this->filterQueryKeys(),
            'q' => $normalizedQuery,
        ];
    }

    private function filterGroups(Request $request, ?Category $category, string $pageType): array
    {
        return array_merge([
            $this->categoryFilter->build($category, $pageType),
            $this->brandFilter->build($request),
            $this->keywordFilter->build($request),
            $this->priceFilter->build($request, $category),
            $this->ratingFilter->build($request),
        ], $this->attributeFilter->build($request));
    }

    private function resolveActiveFilters(array $groups): array
    {
        $priceFilters = [];
        $ratingFilters = [];
        $brandFilters = [];
        $otherFilters = [];

        foreach ($groups as $group) {
            $groupId = $group['id'] ?? null;

            if (! $groupId || ! array_key_exists('selected', $group)) {
                continue;
            }

            $selected = $group['selected'];

            // Price: selected is an array with min/max
            if ($groupId === 'price' && is_array($selected)) {
                $min = $selected['min'] ?? null;
                $max = $selected['max'] ?? null;

                if ($min === null && $max === null) {
                    continue;
                }

                $filter = [
                    'group' => 'price',
                    'value' => [
                        'min' => $min,
                        'max' => $max,
                    ],
                ];

                $label = $this->resolvePriceRangeLabel($group, $min, $max);
                if ($label !== null) {
                    $filter['label'] = $label;
                }

                $priceFilters[] = $filter;

                continue;
            }

            if ($groupId === 'q') {
                continue;
                // $value = (string) ($selected ?? '');
                // if ($value === '') {
                //     continue;
                // }

                // $activeFilters[] = [
                //     'group' => 'q',
                //     'value' => $value,
                //     'label' => $value,
                // ];

                // continue;
            }

            // rating: single threshold value (rating)
            if ($groupId === 'rating') {
                if ($selected === null || $selected === '') {
                    continue;
                }

                $value = (int) $selected;

                $filter = [
                    'group' => 'rating',
                    'value' => $value,
                ];

                $label = $this->resolveOptionLabel($group, $value);
                if ($label !== null) {
                    $filter['label'] = $label;
                }

                $ratingFilters[] = $filter;

                continue;
            }

            // Generic groups (categories, attributes, etc.)
            $selectedValues = is_array($selected) ? $selected : [$selected];

            if (in_array($groupId, ['categories', 'category'], true)) {
                continue;
            }

            foreach ($selectedValues as $selectedValue) {
                if ($selectedValue === null || $selectedValue === '') {
                    continue;
                }

                $label = $this->resolveOptionLabel($group, $selectedValue);

                $filter = [
                    'group' => $groupId,
                    'value' => $selectedValue,
                ];

                if ($label !== null) {
                    $filter['label'] = $label;
                }

                if ($groupId === 'brand') {
                    $brandFilters[] = $filter;
                } else {
                    $otherFilters[] = $filter;
                }
            }
        }

        return array_merge($priceFilters, $ratingFilters, $brandFilters, $otherFilters);
    }

    private function resolveOptionLabel(array $group, mixed $selectedValue): ?string
    {
        if (empty($group['options']) || ! is_array($group['options'])) {
            return null;
        }

        foreach ($group['options'] as $option) {
            if (($option['value'] ?? null) == $selectedValue && isset($option['label'])) {
                return (string) $option['label'];
            }
        }

        return null;
    }

    private function resolvePriceRangeLabel(array $group, ?int $min, ?int $max): ?string
    {
        $options = $group['options'] ?? [];

        foreach ($options as $option) {
            $optionMin = $option['min'] ?? null;
            $optionMax = $option['max'] ?? null;

            if ($optionMin === $min && $optionMax === $max && isset($option['label'])) {
                return (string) $option['label'];
            }
        }

        return null;
    }

    private function normalizeSearchQuery(?string $query): ?string
    {
        $value = trim((string) ($query ?? ''));

        return $value === '' ? null : $value;
    }

    private function filterQueryKeys(): array
    {
        return [
            'min_price',
            'max_price',
            'rating',
            'brand',
            'category',
            'sort',
            'q',
        ];
    }
}
