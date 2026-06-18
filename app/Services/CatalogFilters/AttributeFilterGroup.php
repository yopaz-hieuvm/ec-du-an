<?php

namespace App\Services\CatalogFilters;

use Illuminate\Http\Request;

class AttributeFilterGroup
{
    public function build(Request $request): array
    {
        return [
            $this->colorGroup(),
        ];
    }

    private function colorGroup(): array
    {
        return [
            'id' => 'color',
            'label' => 'Color',
            'type' => 'list',
            'active' => false,
            'selected' => [],
            'options' => [],
        ];
    }
}
