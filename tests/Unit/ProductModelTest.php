<?php

namespace Tests\Unit;

use App\Models\Product;
use App\Models\Seller;
use App\Services\FlashSaleService;
use Tests\TestCase;

class ProductModelTest extends TestCase
{
    public function test_active_scope_only_returns_active_products(): void
    {
        $seller = Seller::factory()->create();
        Product::factory()->create([
            'seller_id' => $seller->id,
            'is_active' => true,
        ]);
        Product::factory()->create([
            'seller_id' => $seller->id,
            'is_active' => false,
        ]);

        $this->assertSame(1, Product::where('seller_id', $seller->id)->active()->count());
    }

    public function test_flash_sale_final_price_uses_service_data(): void
    {
        $fakeService = new class
        {
            public function getFlashSaleInfo($product): array
            {
                return [
                    'final_price' => 45_000,
                    'is_flash_sale' => true,
                ];
            }
        };

        app()->instance(FlashSaleService::class, $fakeService);

        try {
            $product = Product::factory()->create(['price' => 60_000]);

            $this->assertSame(45_000, $product->flash_sale['final_price']);
            $this->assertSame(45_000, $product->final_price);
        } finally {
            app()->forgetInstance(FlashSaleService::class);
        }
    }

    public function test_final_price_defaults_to_price_when_service_returns_null(): void
    {
        $fakeService = new class
        {
            public function getFlashSaleInfo($product): array
            {
                return ['final_price' => null];
            }
        };

        app()->instance(FlashSaleService::class, $fakeService);

        try {
            $product = Product::factory()->create(['price' => 30_000]);

            $this->assertSame(30_000, $product->final_price);
        } finally {
            app()->forgetInstance(FlashSaleService::class);
        }
    }

    public function test_url_includes_slug_and_id(): void
    {
        $product = Product::factory()->create([
            'slug' => 'cool-gadget',
        ]);

        $this->assertStringContainsString($product->slug, $product->url());
        $this->assertStringContainsString((string) $product->id, $product->url());
    }
}
