<?php

namespace App\Services\CatalogFilters;

use Illuminate\Http\Request;

class KeywordFilterGroup
{
    public function build(Request $request): array
    {
        $value = $this->normalizeSearchQuery($request->input('q'));

        return [
            'id' => 'q',
            'label' => 'Keyword',
            'type' => 'keyword',
            'active' => $value !== null,
            'selected' => $value,
        ];
    }

    private function normalizeSearchQuery(?string $query): ?string
    {
        $value = trim((string) ($query ?? ''));

        return $value === '' ? null : $value;
    }
}
