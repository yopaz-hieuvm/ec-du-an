<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Arr;

class CatalogSort
{
    public function resolve(Request $request): ?array
    {
        return $this->resolveSortOption($request->input('sort'));
    }

    public function options(Request $request, ?array $activeSortOption): array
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

    private function resolveSortOption(?string $value): array
    {
        $definitions = $this->sortDefinitions();
        $fallbackKey = 'latest';
        $key = $value && isset($definitions[$value]) ? $value : $fallbackKey;

        return array_merge($definitions[$key], [
            'value' => $key,
        ]);
    }

    private function sortDefinitions(): array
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

    private function filterUrl(Request $request, array $overrides = []): string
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
}
