<?php

namespace App\Support;

use App\Models\ExchangeRate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class CurrencyContextResolver
{
    /**
     * @param  array<int, string>  $supported
     */
    public function __construct(
        private readonly array $supported,
        private readonly string $defaultCurrency
    ) {}

    public function resolve(Request $request): CurrencyContext
    {
        $supported = $this->availableCurrencies();
        $default = $this->defaultCurrencyCode();

        $candidates = [
            'header' => $request->header('X-Display-Currency'),
            'cookie' => $request->cookie('display_currency'),
            'default' => $default,
        ];

        foreach ($candidates as $source => $candidate) {
            $currency = $this->normalizeCandidate($candidate);

            if ($currency === null) {
                continue;
            }

            if (! in_array($currency, $supported, true)) {
                $this->logUnsupportedCurrency($currency, $source, $default);

                return new CurrencyContext($default);
            }

            return new CurrencyContext($currency);
        }

        return new CurrencyContext($default);
    }

    /**
     * @return array<int, string>
     */
    public function availableCurrencies(): array
    {
        return array_values(array_unique([
            ...$this->activeCurrencyCodes(),
            ...$this->configuredCurrencies(),
            $this->defaultCurrencyCode(),
        ]));
    }

    /**
     * @return array<int, string>
     */
    private function configuredCurrencies(): array
    {
        return array_values(array_unique(array_map('strtoupper', $this->supported)));
    }

    /**
     * @return array<int, string>
     */
    private function activeCurrencyCodes(): array
    {
        return Cache::remember(
            'currency.active-codes',
            now()->addMinutes(10),
            function () {
                return ExchangeRate::query()
                    ->where('is_active', true)
                    ->pluck('currency_code')
                    ->map(fn (string $code) => strtoupper($code))
                    ->all();
            }
        );
    }

    private function defaultCurrencyCode(): string
    {
        return strtoupper($this->defaultCurrency);
    }

    private function normalizeCandidate(mixed $candidate): ?string
    {
        if ($candidate === null) {
            return null;
        }

        $value = strtoupper(trim((string) $candidate));

        return $value === '' ? null : $value;
    }

    private function logUnsupportedCurrency(string $currency, string $source, string $default): void
    {
        Log::warning('Unsupported currency encountered; falling back to default.', [
            'currency' => $currency,
            'source' => $source,
            'fallback' => $default,
        ]);
    }
}
