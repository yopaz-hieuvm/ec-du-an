<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Support\Collection;

class ProductQuery
{
    /**
     * Search for products whose name matches the term.
     */
    public function search(?string $keyword, int $limit = 10): Collection
    {
        $keyword = ProductKeywordMatcher::normalize($keyword);

        if ($keyword === null) {
            return collect();
        }

        $query = Product::query()
            ->active()
            ->withDefault();

        ProductKeywordMatcher::apply($query, $keyword);

        return $query
            ->orderByDesc('sold')
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get();
    }
}
