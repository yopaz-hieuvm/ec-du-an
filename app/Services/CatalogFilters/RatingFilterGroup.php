<?php

namespace App\Services\CatalogFilters;

use Illuminate\Http\Request;

class RatingFilterGroup
{
    public function build(Request $request): array
    {
        $selected = $this->normalizeSingle($request->input('rating'));
        $options = collect([5, 4, 3, 2, 1])->map(fn ($star) => [
            'value' => $star,
            'active' => $selected === $star,
        ])->toArray();

        return [
            'id' => 'rating',
            'label' => 'Rating',
            'type' => 'list',
            'active' => $selected !== null,
            'selected' => $selected,
            'options' => $options,
        ];
    }

    private function normalizeSingle($value)
    {
        if ($value === null || $value === '') {
            return null;
        }

        return is_numeric($value) ? (int) $value : null;
    }
}
