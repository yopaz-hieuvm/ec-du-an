<?php

namespace App\Console\Commands;

use App\Models\CambodiaCommune;
use App\Models\CambodiaDistrict;
use App\Models\CambodiaProvince;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class ImportCambodiaCommunes extends Command
{
    protected $signature = 'import:cambodia-communes {--page_size=25}';

    protected $description = 'Import Cambodian communes from the MEF public dataset.';

    public function handle()
    {
        $url = 'https://data.mef.gov.kh/api/v1/public-datasets/pd_66a8603900604c000123e146/json';
        $pageSize = (int) $this->option('page_size');
        $page = 1;
        $totalPages = null;
        $importedCount = 0;
        $totalItems = null;
        $provinceMap = CambodiaProvince::query()
            ->pluck('id', 'province_code')
            ->all();
        $districtMap = CambodiaDistrict::query()
            ->pluck('id', 'district_code')
            ->all();

        if (empty($provinceMap)) {
            $this->warn('No provinces found; run import:cambodia-provinces first.');
        }

        if (empty($districtMap)) {
            $this->warn('No districts found; run import:cambodia-districts first.');
        }

        do {
            $response = Http::get($url, [
                'page' => $page,
                'page_size' => $pageSize,
            ]);

            if (!$response->ok()) {
                $this->error('Failed to fetch page ' . $page);

                return 1;
            }

            $payload = $response->json();
            $totalItems = $totalItems ?? (int) ($payload['total_items'] ?? 0);
            $rows = [];
            foreach ($payload['items'] ?? [] as $item) {
                $communeCode = $item['commune_code'] ?? null;
                if (empty($communeCode)) {
                    continue;
                }

                $provinceCode = $item['province_code'] ?? null;
                $districtCode = $item['district_code'] ?? null;
                $rows[] = [
                    'province_id' => $provinceCode ? ($provinceMap[$provinceCode] ?? null) : null,
                    'district_id' => $districtCode ? ($districtMap[$districtCode] ?? null) : null,
                    'province_code' => $provinceCode,
                    'district_code' => $districtCode,
                    'commune_code' => $communeCode,
                    'commune_en' => $item['commune_en'] ?? null,
                    'commune_kh' => $item['commune_kh'] ?? null,
                    'row_number' => isset($item['row_number']) ? (int) $item['row_number'] : null,
                ];
            }

            if (!empty($rows)) {
                CambodiaCommune::query()->upsert(
                    $rows,
                    ['commune_code'],
                    ['province_id', 'district_id', 'province_code', 'district_code', 'commune_en', 'commune_kh', 'row_number']
                );

                $importedCount += count($rows);
            }

            $totalPages = (int) ($payload['total_pages'] ?? $totalPages ?? 1);
            $displayTotal = $totalItems ?: 'unknown';
            $this->info("Imported {$importedCount}/{$displayTotal} communes");
            $page++;
        } while ($totalPages && $page <= $totalPages);

        $this->info('Finished importing communes.');

        return 0;
    }
}
