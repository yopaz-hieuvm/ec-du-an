<?php

namespace Tests\Feature;

use App\Models\ExchangeRate;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CurrencyControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withMiddleware()->withoutMiddleware(\App\Http\Middleware\VerifyCsrfToken::class);
        session()->flush();
    }

    public function test_update_accepts_supported_currency_and_sets_cookie(): void
    {
        ExchangeRate::query()->create([
            'currency_code' => 'KHR',
            'name' => 'Khmer Riel',
            'rate' => 4000,
            'is_active' => true,
        ]);

        $response = $this->post('/currency', ['currency' => 'KHR']);

        $response->assertNoContent();
        $response->assertCookie('display_currency', 'KHR', false);
    }

    public function test_update_rejects_unsupported_currency(): void
    {
        $response = $this->post('/currency', ['currency' => 'XYZ']);

        $response->assertStatus(302); // validation redirect
    }
}
