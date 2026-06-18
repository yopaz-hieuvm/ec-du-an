<?php

namespace App\Console\Commands;

use App\Models\UiTranslation;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Schema;

class UpdateTranslations extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'translation:update';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Load locale JSON files and insert missing UI translation keys without overwriting existing rows.';

    public function handle(): int
    {
        if (! Schema::hasTable('ui_translations')) {
            $this->error('The ui_translations table does not exist.');

            return 1;
        }

        $english = $this->readTranslations('en-US');
        $khmer = $this->readTranslations('km-KH');

        $allKeys = array_unique(array_merge(array_keys($english), array_keys($khmer)));

        if ($allKeys === []) {
            $this->info('No localization keys found in the locale files.');

            return 0;
        }

        sort($allKeys);

        $existingRows = UiTranslation::query()
            ->select(['id', 'translation_key', 'en', 'km'])
            ->whereIn('translation_key', $allKeys)
            ->get();
        $existingLookup = $existingRows->keyBy('translation_key');

        $now = now();
        $rowsToInsert = [];

        $rowsToUpdate = [];

        foreach ($allKeys as $key) {
            $englishValue = $english[$key] ?? $key;
            $khmerValue = $khmer[$key] ?? null;
            $existing = $existingLookup->get($key);

            if (! $existing) {
                $rowsToInsert[] = [
                    'translation_key' => $key,
                    'en' => $englishValue,
                    'km' => $khmerValue,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];

                continue;
            }

            $update = [];

            if (! $existing->en || $existing->en === $key) {
                if ($englishValue) {
                    $update['en'] = $englishValue;
                }
            }

            if (
                ! $existing->km ||
                $existing->km === $key ||
                ($khmerValue !== null && $existing->km === $existing->en && $existing->km !== $khmerValue)
            ) {
                if ($khmerValue !== null) {
                    $update['km'] = $khmerValue;
                }
            }

            if ($update !== []) {
                $update['updated_at'] = $now;
                $rowsToUpdate[$existing->id] = $update;
            }
        }

        foreach (array_chunk($rowsToInsert, 500) as $chunk) {
            UiTranslation::query()->insert($chunk);
        }

        foreach ($rowsToUpdate as $id => $update) {
            UiTranslation::query()->whereKey($id)->update($update);
        }

        if ($rowsToInsert === [] && $rowsToUpdate === []) {
            $this->info('The UI translations table already contains all keys and values.');

            return 0;
        }

        if ($rowsToInsert !== []) {
            $this->info(sprintf('Inserted %d missing translation keys.', count($rowsToInsert)));
        }

        if ($rowsToUpdate !== []) {
            $this->info(sprintf('Updated %d existing translation rows.', count($rowsToUpdate)));
        }

        return 0;
    }

    /**
     * Load and normalize translations from a locale JSON file.
     */
    private function readTranslations(string $locale): array
    {
        $path = resource_path("js/i18n/locales/{$locale}/common.json");

        if (! is_file($path)) {
            return [];
        }

        $contents = file_get_contents($path);

        if ($contents === false) {
            return [];
        }

        $data = json_decode($contents, true);

        if (! is_array($data)) {
            return [];
        }

        return $this->flattenTranslations($data);
    }

    /**
     * Flatten a nested translation array into dot notation.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, string>
     */
    private function flattenTranslations(array $data, string $prefix = ''): array
    {
        $result = [];

        foreach ($data as $key => $value) {
            $fullKey = $prefix === '' ? (string) $key : "{$prefix}.{$key}";

            if (is_array($value)) {
                $result = array_replace($result, $this->flattenTranslations($value, $fullKey));

                continue;
            }

            $result[$fullKey] = is_scalar($value) ? (string) $value : json_encode($value);
        }

        return $result;
    }
}
