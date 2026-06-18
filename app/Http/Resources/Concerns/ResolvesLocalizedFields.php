<?php

namespace App\Http\Resources\Concerns;

trait ResolvesLocalizedFields
{
    protected function localizedText(?string $english, ?string $khmer, ?string $fallback = ''): ?string
    {
        if (app()->getLocale() === 'km-KH') {
            return $khmer ?: $english ?: $fallback;
        }

        return $english ?: $khmer ?: $fallback;
    }

    /**
     * @param  array<string, mixed>|null  $english
     * @param  array<string, mixed>|null  $khmer
     * @return array<string, mixed>
     */
    protected function localizedArray(?array $english, ?array $khmer): array
    {
        if (app()->getLocale() === 'km-KH') {
            return $khmer ?? $english ?? [];
        }

        return $english ?? $khmer ?? [];
    }
}
