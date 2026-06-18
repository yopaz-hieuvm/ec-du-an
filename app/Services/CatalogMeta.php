<?php

namespace App\Services;

use App\Http\Resources\CategoryResource;
use App\Models\Category;

class CatalogMeta
{
    public function build(?Category $category): array
    {
        if ($category === null) {
            return [];
        }

        $payload = CategoryResource::make($category)->resolve();

        return [
            'title' => $payload['meta_title'] ?? $payload['name'] ?? null,
            'description' => $payload['meta_description'] ?? $payload['description'] ?? null,
            'image' => $payload['image'] ?? null,
        ];
    }
}
