<?php

namespace App\Support;

use App\Models\ExchangeRate;
use Illuminate\Support\Facades\Cache;

class ExchangeRateProvider
{
    /**
     * @return array<string, float>
     */
    public static function rates(?string $baseCurrency = null): array
    {
        $base = strtoupper($baseCurrency ?? config('currency.base', 'USD'));

        return Cache::remember(
            "exchange-rates-{$base}",
            now()->addMinutes(10),
            function () use ($base) {
                $definitions = ExchangeRate::query()
                    ->where('is_active', true)
                    ->get()
                    ->mapWithKeys(function (ExchangeRate $rate) {
                        return [strtoupper($rate->currency_code) => (float) $rate->rate];
                    })
                    ->all();

                $definitions[$base] ??= 1.0;

                return $definitions;
            }
        );
    }
}
