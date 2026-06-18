<?php

namespace App\Services;

use App\Support\ExchangeRateProvider;
use InvalidArgumentException;

class ExchangeService
{
    /**
     * Convert a monetary amount between currencies using configured exchange rates.
     *
     * Amounts in USD are stored in cents; other currencies are expected in major units.
     */
    public function convert(int|float $amount, string $from, string $to): float
    {
        $source = strtoupper(trim($from));
        $target = strtoupper(trim($to));

        if ($source === '' || $target === '') {
            throw new InvalidArgumentException('Currency codes cannot be empty.');
        }

        $baseCurrency = strtoupper(config('currency.base', 'USD'));
        $rates = ExchangeRateProvider::rates($baseCurrency);

        $amountInBase = $this->toBaseCurrency((float) $amount, $source, $baseCurrency, $rates);

        if ($target === $baseCurrency) {
            return $amountInBase;
        }

        $targetRate = $rates[$target] ?? null;
        if (! $targetRate || $targetRate <= 0) {
            throw new InvalidArgumentException("Unsupported target currency [{$target}].");
        }

        return $amountInBase / $targetRate;
    }

    /**
     * @param  array<string, float>  $rates
     */
    private function toBaseCurrency(
        float $amount,
        string $sourceCurrency,
        string $baseCurrency,
        array $rates
    ): float {
        $normalized = $this->normalizeAmount($amount, $sourceCurrency, $baseCurrency);

        if ($sourceCurrency === $baseCurrency) {
            return $normalized;
        }

        $sourceRate = $rates[$sourceCurrency] ?? null;
        if (! $sourceRate || $sourceRate <= 0) {
            throw new InvalidArgumentException("Unsupported source currency [{$sourceCurrency}].");
        }

        // Rates are defined as base-currency value per one unit of source currency.
        return $normalized * $sourceRate;
    }

    private function normalizeAmount(float $amount, string $currency, string $baseCurrency): float
    {
        if ($currency === 'USD' && $baseCurrency === 'USD') {
            // USD amounts are stored in cents to avoid floating-point issues.
            return $amount / 100;
        }

        return $amount;
    }
}
