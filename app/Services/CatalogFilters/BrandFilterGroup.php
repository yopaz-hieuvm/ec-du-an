<?php

namespace App\Services\CatalogFilters;

use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class BrandFilterGroup
{
    public function build(Request $request): array
    {
        $selected = $this->normalizeSelection($request->input('brand'));

        $brands = $this->availableBrands();

        $options = $brands->map(function (Brand $brand) use ($selected) {
            return [
                'value' => $brand->id,
                'label' => $brand->name,
                'active' => $selected->contains($brand->id),
            ];
        })->values()->all();

        return [
            'id' => 'brand',
            'label' => 'Brand',
            'type' => 'list',
            'active' => $selected->isNotEmpty(),
            'selected' => $selected->all(),
            'options' => $options,
        ];
    }

    private function availableBrands(): Collection
    {
        return Brand::query()
            ->where('is_active', true)
            ->orderBy('name')
            ->get();
    }

    private function normalizeSelection($value): Collection
    {
        if (is_string($value)) {
            $value = array_filter(explode(',', $value));
        }

        if (is_numeric($value)) {
            $value = [$value];
        }

        if (! is_array($value)) {
            return collect();
        }

        return collect($value)
            ->map(fn ($id) => is_numeric($id) ? (int) $id : null)
            ->filter(fn ($id) => $id !== null)
            ->unique()
            ->values();
    }
}
