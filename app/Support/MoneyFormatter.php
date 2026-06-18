<?php

namespace App\Support;

class MoneyFormatter
{
    /**
     * Render a numeric amount with a currency symbol.
     */
    public static function formatCurrency(
        int|float $amount,
        ?string $currencyCode = null,
        ?string $baseCurrencyOverride = null
    ): string {
        $baseCurrency = strtoupper($baseCurrencyOverride ?? config('currency.base', 'USD'));
        $currency = $currencyCode
            ? strtoupper($currencyCode)
            : self::resolveDisplayCurrency();

        $numericAmount = self::convertAmountToCurrency((float) $amount, $currency, $baseCurrency);

        $zeroDecimalCurrencies = ['JPY', 'KRW', 'VND', 'KHR'];
        $decimals = in_array($currency, $zeroDecimalCurrencies, true) ? 0 : 2;

        $formattedNumber = number_format($numericAmount, $decimals, '.', ',');

        if ($currency === 'USD') {
            return '$'.$formattedNumber;
        }

        if ($currency === 'KHR') {
            return '៛' . $formattedNumber;
        }

        return "{$currency} {$formattedNumber}";
    }

    public static function formatNumericAmount(
        int|float $amount,
        ?string $currencyCode = null,
        ?string $baseCurrencyOverride = null
    ): string {
        $baseCurrency = strtoupper($baseCurrencyOverride ?? config('currency.base', 'USD'));
        $currency = $currencyCode
            ? strtoupper($currencyCode)
            : self::resolveDisplayCurrency();

        $numericAmount = self::convertAmountToCurrency((float) $amount, $currency, $baseCurrency);

        $zeroDecimalCurrencies = ['JPY', 'KRW', 'VND', 'KHR'];
        $decimals = in_array($currency, $zeroDecimalCurrencies, true) ? 0 : 2;

        $formattedNumber = number_format($numericAmount, $decimals, '.', ',');

        return $formattedNumber;
    }

    /**
     * Calculate discount label between two price points.
     */
    public static function formatDiscount(?float $current, ?float $original): ?string
    {
        if ($current === null || $original === null || $original <= 0 || $original <= $current) {
            return null;
        }

        $percent = round((($original - $current) / $original) * 100);

        return $percent > 0 ? sprintf('-%d%%', $percent) : null;
    }

    /**
     * Format total sold units into a compact notation.
     */
    public static function formatSold(int $sold): string
    {
        if ($sold >= 1_000_000) {
            return round($sold / 1_000_000, 1).'M';
        }

        if ($sold >= 1_000) {
            return round($sold / 1_000, 1).'k';
        }

        return (string) $sold;
    }

    private static function convertAmountToCurrency(float $amount, string $targetCurrency, string $baseCurrency): float
    {
        $amount = self::normalizeStoredAmount($amount, $baseCurrency);

        if ($targetCurrency === $baseCurrency) {
            return $amount;
        }

        $rates = ExchangeRateProvider::rates($baseCurrency);
        $rate = $rates[$targetCurrency] ?? null;

        if ($rate && $rate > 0) {
            return $amount / $rate;
        }

        return $amount;
    }

    private static function normalizeStoredAmount(float $amount, string $currency): float
    {
        if ($currency === 'USD') {
            return $amount / 100;
        }

        return $amount;
    }

    private static function resolveDisplayCurrency(): string
    {
        if (app()->bound(CurrencyContext::class)) {
            return app(CurrencyContext::class)->displayCurrency;
        }

        return strtoupper(config('currency.default', config('currency.base', 'USD')));
    }
}
