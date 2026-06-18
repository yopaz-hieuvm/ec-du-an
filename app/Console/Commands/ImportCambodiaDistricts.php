<?php

namespace App\Console\Commands;

use App\Models\CambodiaDistrict;
use App\Models\CambodiaProvince;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class ImportCambodiaDistricts extends Command
{
    protected $signature = 'import:cambodia-districts {--page_size=25}';

    protected $description = 'Import Cambodian districts from the MEF public dataset.';

    public function handle()
    {
        $url = 'https://data.mef.gov.kh/api/v1/public-datasets/pd_66a8603800604c000123e145/json';
        $pageSize = (int) $this->option('page_size');
        $page = 1;
        $totalPages = null;
        $rows = [];
        $provinceMap = CambodiaProvince::query()
            ->pluck('id', 'province_code')
            ->all();

        if (empty($provinceMap)) {
            $this->warn('No provinces found; run import:cambodia-provinces first.');
        }

        do {
            $response = Http::get($url, [
                'page' => $page,
                'page_size' => $pageSize,
            ]);

            if (! $response->ok()) {
                $this->error('Failed to fetch page '.$page);

                return 1;
            }

            $payload = $response->json();
            foreach ($payload['items'] ?? [] as $item) {
                $districtCode = $item['district_code'] ?? null;
                if (empty($districtCode)) {
                    continue;
                }

                $provinceCode = $item['province_code'] ?? null;
                $rows[] = [
                    'province_id' => $provinceCode ? ($provinceMap[$provinceCode] ?? null) : null,
                    'province_code' => $provinceCode,
                    'district_code' => $districtCode,
                    'district_en' => $item['district_en'] ?? null,
                    'district_kh' => $item['district_kh'] ?? null,
                    'row_number' => isset($item['row_number']) ? (int) $item['row_number'] : null,
                ];
            }

            $totalPages = (int) ($payload['total_pages'] ?? $totalPages ?? 1);
            $page++;
        } while ($totalPages && $page <= $totalPages);

        if (! empty($rows)) {
            CambodiaDistrict::query()->upsert(
                $rows,
                ['district_code'],
                ['province_id', 'province_code', 'district_en', 'district_kh', 'row_number']
            );
        }

        $this->info('Imported '.count($rows).' districts');

        return 0;
    }
}
