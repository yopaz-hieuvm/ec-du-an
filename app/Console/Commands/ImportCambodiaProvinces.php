<?php

namespace App\Console\Commands;

use App\Models\CambodiaProvince;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;

class ImportCambodiaProvinces extends Command
{
    protected $signature = 'import:cambodia-provinces {--page_size=25}';

    protected $description = 'Import Cambodian provinces from the MEF public dataset.';

    public function handle()
    {
        $url = 'https://data.mef.gov.kh/api/v1/public-datasets/pd_66a8603700604c000123e144/json';
        $pageSize = (int) $this->option('page_size');
        $page = 1;
        $totalPages = null;
        $rows = [];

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
                $rows[] = [
                    'province_code' => $item['province_code'] ?? null,
                    'province_en' => $item['province_en'] ?? null,
                    'province_kh' => $item['province_kh'] ?? null,
                    'row_number' => isset($item['row_number']) ? (int) $item['row_number'] : null,
                ];
            }

            $totalPages = (int) ($payload['total_pages'] ?? $totalPages ?? 1);
            $page++;
        } while ($totalPages && $page <= $totalPages);

        $rows = array_filter($rows, fn ($row) => ! empty($row['province_code']));

        if (! empty($rows)) {
            CambodiaProvince::query()->upsert(
                $rows,
                ['province_code'],
                ['province_en', 'province_kh', 'row_number']
            );
        }

        $this->info('Imported '.count($rows).' provinces');

        return 0;
    }
}
