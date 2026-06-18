<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ui_translations', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('translation_key')->unique();
            $table->text('en');
            $table->text('km')->nullable();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->timestamps();
        });

        $englishTranslations = $this->readTranslationsFromFile(
            resource_path('js/i18n/locales/en-US/common.json')
        );

        $khmerTranslations = $this->readTranslationsFromFile(
            resource_path('js/i18n/locales/km-KH/common.json')
        );

        $allKeys = array_unique(array_merge(array_keys($englishTranslations), array_keys($khmerTranslations)));

        $now = now();
        $rows = [];

        foreach ($allKeys as $key) {
            $rows[] = [
                'translation_key' => $key,
                'en' => (string) ($englishTranslations[$key] ?? $key),
                'km' => $khmerTranslations[$key] ?? null,
                'created_at' => $now,
                'updated_at' => $now,
            ];
        }

        foreach (array_chunk($rows, 500) as $chunk) {
            DB::table('ui_translations')->insert($chunk);
        }

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasTable('ui_translations')) {
            return;
        }

        $rows = DB::table('ui_translations')->select('translation_key', 'en', 'km')->get();

        $english = [];
        $khmer = [];

        foreach ($rows as $row) {
            $this->expandTranslationKey($english, $row->translation_key, $row->en ?? '');

            if ($row->km !== null) {
                $this->expandTranslationKey($khmer, $row->translation_key, $row->km);
            }
        }

        Schema::dropIfExists('ui_translations');

        Schema::create('ui_translations', function (Blueprint $table) {
            $table->id();
            $table->string('locale', 12);
            $table->string('namespace', 64)->default('common');
            $table->json('content');
            $table->timestamps();

            $table->unique(['locale', 'namespace']);
        });

        $now = now();

        DB::table('ui_translations')->insert([
            [
                'locale' => 'en-US',
                'namespace' => 'common',
                'content' => json_encode($english, JSON_UNESCAPED_UNICODE),
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'locale' => 'km-KH',
                'namespace' => 'common',
                'content' => json_encode($khmer, JSON_UNESCAPED_UNICODE),
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
    }

    /**
     * Load and flatten translations from a locale JSON file.
     *
     * @return array<string, string>
     */
    private function readTranslationsFromFile(string $path): array
    {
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
     * Flatten nested translations into dot notation.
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
};
