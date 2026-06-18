<?php

namespace App\Support;

use App\Models\UiTranslation;

class TranslationRepository
{
    /**
     * Retrieve translations for a locale/namespace pair.
     *
     * @return array<string, mixed>
     */
    public function forLocale(string $locale, string $namespace = 'common'): array
    {
        $normalizedLocale = $this->normalizeLocale($locale);

        $column = $this->columnForLocale($normalizedLocale);
        $rows = UiTranslation::query()->select(['translation_key', 'en', 'km'])->get();

        $translations = [];

        foreach ($rows as $row) {
            $value = $row->{$column} ?? $row->en;

            $this->expandTranslationKey($translations, $row->translation_key, $value);
        }

        return $translations;
    }

    /**
     * Clear cached translations after updates.
     */
    public function forget(string $locale, string $namespace = 'common'): void
    {
        // No in-memory cache; retained for compatibility with callers.
    }

    private function normalizeLocale(string $locale): string
    {
        return str_replace('_', '-', $locale);
    }

    private function columnForLocale(string $locale): string
    {
        if (str_starts_with($locale, 'km')) {
            return 'km';
        }

        return 'en';
    }

    /**
     * Rebuild nested structure from a dot-notation key.
     *
     * @param  array<string, mixed>  $target
     */
    private function expandTranslationKey(array &$target, string $key, mixed $value): void
    {
        $segments = explode('.', $key);
        $cursor = &$target;

        foreach ($segments as $segment) {
            if (! isset($cursor[$segment]) || ! is_array($cursor[$segment])) {
                $cursor[$segment] = [];
            }

            $cursor = &$cursor[$segment];
        }

        $cursor = $value;
    }
}
