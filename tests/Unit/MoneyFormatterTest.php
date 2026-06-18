<?php

namespace Tests\Unit;

use App\Models\ExchangeRate;
use App\Support\CurrencyContext;
use App\Support\MoneyFormatter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class MoneyFormatterTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
    }

    public function test_formats_usd_from_cents_by_default(): void
    {
        $this->assertSame('$1.23', MoneyFormatter::formatCurrency(123));
        $this->assertSame('$12.35', MoneyFormatter::formatCurrency(1234.56));
    }

    public function test_formats_khr_using_exchange_rate_and_zero_decimals(): void
    {
        Cache::flush();
        ExchangeRate::query()->create([
            'currency_code' => 'KHR',
            'name' => 'Khmer Riel',
            'rate' => 0.00025, // 1 KHR = 0.00025 USD (~4000 KHR per USD)
            'is_active' => true,
        ]);
        app()->instance(CurrencyContext::class, new CurrencyContext('KHR'));

        try {
            // 123 cents = 1.23 USD -> ~4920 KHR, zero decimals
            $this->assertSame('៛4,920', MoneyFormatter::formatCurrency(123));
        } finally {
            app()->forgetInstance(CurrencyContext::class);
        }
    }
}
