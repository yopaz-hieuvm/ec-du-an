<?php

namespace App\Queries;

use App\Models\Category;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

final class CategoryQuery
{
    public static function rootActiveOrdered(): Collection
    {
        return self::buildRootQuery()->get();
    }

    public static function rootFeaturedActiveOrdered(): Collection
    {
        return self::buildRootQuery()
            ->where('is_featured', true)
            ->get();
    }

    private static function buildRootQuery(): Builder
    {
        return Category::query()
            ->roots()
            ->where('is_active', true)
            ->orderBy('display_order')
            ->orderBy('name');
    }
}
