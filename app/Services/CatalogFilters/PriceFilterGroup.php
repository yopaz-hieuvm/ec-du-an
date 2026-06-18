<?php

namespace App\Services\CatalogFilters;

use App\Models\Category;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;

class PriceFilterGroup
{
    public function build(Request $request, ?Category $category): array
    {
        $selectedMin = $this->normalizeRangeEndpoint($request->input('min_price'));
        $selectedMax = $this->normalizeRangeEndpoint($request->input('max_price'));

        $options = $this->buildPriceOptions(
            $this->priceRangesForCategory($category),
            $selectedMin,
            $selectedMax
        );

        $hasActivePreset = collect($options)->contains('active', true);

        if (($selectedMin !== null || $selectedMax !== null) && ! $hasActivePreset) {
            $options[] = [
                'min' => $selectedMin,
                'max' => $selectedMax,
                'label' => $this->labelForRange($selectedMin, $selectedMax),
                'active' => true,
                'custom' => true,
            ];
        }

        return [
            'id' => 'price',
            'label' => 'Price',
            'type' => 'range_list',
            'active' => $selectedMin !== null || $selectedMax !== null,
            'options' => $options,
            'selected' => [
                'min' => $selectedMin,
                'max' => $selectedMax,
            ],
        ];
    }

    private function priceRangesForCategory(?Category $category): array
    {
        $ranges = $category?->price_ranges ?? [];

        if (! empty($ranges)) {
            return $ranges;
        }

        $config = config('filters.price.options', []);

        return ! empty($config) ? $config : [];
    }

    private function buildPriceOptions(array $ranges, ?int $selectedMin, ?int $selectedMax): array
    {
        return collect($ranges)->map(function (array $range) use ($selectedMin, $selectedMax) {
            $min = $this->normalizeRangeEndpoint($range['min'] ?? null);
            $max = $this->normalizeRangeEndpoint($range['max'] ?? null);

            return [
                'min' => $min,
                'max' => $max,
                'label' => $this->labelForRange($min, $max),
                'active' => $this->priceRangeMatches($min, $max, $selectedMin, $selectedMax),
            ];
        })->values()->all();
    }

    private function priceRangeMatches(?int $rangeMin, ?int $rangeMax, ?int $selectedMin, ?int $selectedMax): bool
    {
        return $rangeMin === $selectedMin && $rangeMax === $selectedMax;
    }

    private function labelForRange(?int $min, ?int $max): string
    {
        if ($min === null && $max === null) {
            return 'Any price';
        }

        if ($min === null) {
            return sprintf('%s %s', $this->rangeLabel('under'), MoneyFormatter::formatCurrency($max));
        }

        if ($max === null) {
            return sprintf('%s %s', $this->rangeLabel('over'), MoneyFormatter::formatCurrency($min));
        }

        return sprintf(
            '%s - %s',
            MoneyFormatter::formatCurrency($min),
            MoneyFormatter::formatCurrency($max),
        );
    }

    private function rangeLabel(string $key): string
    {
        $locale = app()->getLocale();
        $labels = [
            'km-KH' => [
                'under' => 'ក្រោម',
                'over' => 'លើ',
            ],
        ];

        return $labels[$locale][$key] ?? ucfirst($key);
    }

    private function normalizeRangeEndpoint($value): ?int
    {
        return is_numeric($value) ? (int) $value : null;
    }
}
