<?php

namespace Tests\Unit;

use App\Models\ProductVariant;
use App\Services\FlashSaleService;
use Tests\TestCase;

class ProductVariantModelTest extends TestCase
{
    public function test_url_contains_product_slug_and_variant_id(): void
    {
        $variant = ProductVariant::factory()->create();

        $this->assertStringContainsString($variant->product->slug, $variant->url());
        $this->assertStringContainsString($variant->getKey(), $variant->url());
    }

    public function test_final_price_uses_flash_sale_service(): void
    {
        $variant = ProductVariant::factory()->create();

        $fakeService = new class
        {
            public function calculateFinalPriceProductVariant($input): int
            {
                return 7_500;
            }
        };

        app()->instance(FlashSaleService::class, $fakeService);

        $this->assertSame(7_500, $variant->final_price);
    }
}
