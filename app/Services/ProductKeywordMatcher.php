<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Builder;

class ProductKeywordMatcher
{
    public static function normalize(?string $keyword): ?string
    {
        $value = trim((string) ($keyword ?? ''));

        return $value === '' ? null : $value;
    }

    public static function apply(Builder $query, string $keyword): void
    {
        $pattern = '%'.str_replace('%', '\\%', $keyword).'%';

        $query->where(function (Builder $builder) use ($pattern) {
            $builder->where('products.name', 'like', $pattern);
        });
    }
}
