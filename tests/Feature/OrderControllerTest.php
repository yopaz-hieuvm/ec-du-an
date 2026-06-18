<?php

namespace Tests\Feature;

use App\Models\CambodiaCommune;
use App\Models\CambodiaDistrict;
use App\Models\CambodiaProvince;
use App\Models\ProductVariant;
use App\Services\Orders\CartService as OrderCartService;
use App\Services\Orders\CheckoutService;
use App\Services\Orders\OrderPaymentService;
use Tests\TestCase;

class OrderControllerTest extends TestCase
{
    public function test_place_order_rejects_price_mismatch(): void
    {
        $province = CambodiaProvince::factory()->create();
        $district = CambodiaDistrict::factory()->create(['province_id' => $province->id]);
        $commune = CambodiaCommune::factory()->create([
            'province_id' => $province->id,
            'district_id' => $district->id,
        ]);

        $variant = ProductVariant::factory()->create();

        $this->mock(CheckoutService::class, function ($mock) {
            $mock->shouldReceive('preview')->once()->andReturn([
                'summary' => [
                    'items_subtotal' => 1000,
                    'shipping_fee' => 100,
                    'discount_total' => 0,
                    'grand_total' => 1200,
                ],
            ]);
            $mock->shouldReceive('buildPriceChecksum')
                ->once()
                ->with([
                    'items_subtotal' => 1000,
                    'shipping_fee' => 100,
                    'discount_total' => 0,
                    'grand_total' => 1200,
                ], 'USD')
                ->andReturn(hash('sha256', '1000|100|0|USD'));
            $mock->shouldNotReceive('createCheckout');
        });

        $this->mock(OrderPaymentService::class, fn ($mock) => $mock->shouldNotReceive('create'));
        $this->mock(OrderCartService::class, function ($mock) {
            $mock->shouldNotReceive('removeItemsById');
            $mock->shouldNotReceive('removeItemsByVariant');
        });

        $payload = [
            'items' => [
                [
                    'variant_id' => $variant->id,
                    'quantity' => 1,
                ],
            ],
            'customer' => [
                'type' => 'guest',
                'name' => 'Test Buyer',
                'phone' => '0123456789',
                'email' => 'buyer@metmall.test',
            ],
            'shipping_address' => [
                'province_id' => $province->id,
                'district_id' => $district->id,
                'commune_id' => $commune->id,
                'address_line' => '123 Metmall Blvd',
                'country' => 'KH',
            ],
            'shipping' => [
                'method' => 'fake',
                'service_code' => 'express',
            ],
            'payment' => [
                'method' => 'cod',
            ],
            'price_checksum' => str_repeat('0', 64),
        ];

        $this->postJson(route('api.orders.place'), $payload)
            ->assertStatus(409)
            ->assertJsonPath('code', 'PRICE_CHANGED')
            ->assertJsonPath('message', 'Order changed. Please refresh the page.');
    }
}
