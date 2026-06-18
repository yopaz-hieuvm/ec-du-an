<?php

namespace Database\Seeders;

use App\Models\ExchangeRate;
use Illuminate\Database\Seeder;

class ExchangeRateSeeder extends Seeder
{
    /**
     * Seed base exchange rates keyed to KHR.
     */
    public function run(): void
    {
        $rates = [
            [
                'currency_code' => 'KHR',
                'name' => 'Cambodian Riel',
                'rate' => 1 / 4014,
            ],
            [
                'currency_code' => 'USD',
                'name' => 'US Dollar',
                // Because we store USD in cents, 1 cent = 40.14 KHR
                'rate' => 1,
            ],
        ];

        foreach ($rates as $payload) {
            ExchangeRate::query()->updateOrCreate(
                ['currency_code' => $payload['currency_code']],
                $payload
            );
        }
    }
}
