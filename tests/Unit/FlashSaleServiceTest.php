<?php

namespace Tests\Unit;

use App\Models\FlashSaleCampaign;
use App\Models\FlashSaleItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\FlashSaleService;
use Carbon\Carbon;
use Tests\TestCase;

class FlashSaleServiceTest extends TestCase
{
    private FlashSaleService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->service = new FlashSaleService;
    }

    protected function tearDown(): void
    {
        $this->flushFlashSaleCache();

        parent::tearDown();
    }

    public function test_get_flash_sale_info_returns_empty_when_no_item(): void
    {
        $product = Product::factory()->create(['price' => 100_000]);

        $info = $this->service->getFlashSaleInfo($product);

        $this->assertFalse($info['is_flash_sale']);
        $this->assertSame(100_000, $info['final_price']);
        $this->assertNull($info['type']);
    }

    public function test_get_flash_sale_info_returns_empty_when_campaign_inactive(): void
    {
        [$product, $variant] = $this->createProductWithVariant(['price' => 120_000]);

        $campaign = FlashSaleCampaign::factory()->create([
            'status' => 'ended',
            'start_at' => Carbon::now()->subDays(5),
            'end_at' => Carbon::now()->subDays(1),
        ]);

        FlashSaleItem::factory()->create([
            'campaign_id' => $campaign->id,
            'product_id' => $product->id,
            'variant_id' => $variant->id,
            'flash_price' => 80_000,
            'discount_percent' => null,
            'discount_amount' => null,
            'status' => 'active',
        ]);

        $info = $this->service->getFlashSaleInfo($product);

        $this->assertFalse($info['is_flash_sale']);
    }

    public function test_get_flash_sale_info_returns_price_based_flash_sale(): void
    {
        [$product, $variant] = $this->createProductWithVariant(['price' => 200_000], ['price' => 200_000]);

        $this->createActiveFlashSale($product, $variant, [
            'flash_price' => 150_000,
            'discount_percent' => null,
            'discount_amount' => null,
        ]);

        $info = $this->service->getFlashSaleInfo($product);

        $this->assertTrue($info['is_flash_sale']);
        $this->assertSame('price', $info['type']);
        $this->assertSame(150_000, $info['flash_price']);
        $this->assertSame(150_000, $info['final_price']);
    }

    public function test_calculate_final_price_product_variant_applies_amount_discount(): void
    {
        [$product, $variant] = $this->createProductWithVariant(['price' => 250_000], ['price' => 250_000]);

        $this->createActiveFlashSale($product, $variant, [
            'flash_price' => null,
            'discount_percent' => null,
            'discount_amount' => 30_000,
        ]);

        $finalPrice = $this->service->calculateFinalPriceProductVariant($variant);

        $this->assertSame(220_000, $finalPrice);
    }

    public function test_calculate_final_price_product_variant_applies_percent_discount(): void
    {
        [$product, $variant] = $this->createProductWithVariant(['price' => 180_000], ['price' => 180_000]);

        $this->createActiveFlashSale($product, $variant, [
            'flash_price' => null,
            'discount_percent' => 25,
            'discount_amount' => null,
        ]);

        $expected = 180_000 - intval(180_000 * 25 / 100);

        $this->assertSame($expected, $this->service->calculateFinalPriceProductVariant($variant));
    }

    public function test_calculate_final_price_product_variant_uses_campaign_percent_when_item_empty(): void
    {
        [$product, $variant] = $this->createProductWithVariant(['price' => 200_000], ['price' => 200_000]);

        $this->createActiveFlashSale(
            $product,
            $variant,
            [
                'flash_price' => null,
                'discount_percent' => null,
                'discount_amount' => null,
            ],
            [
                'discount_type' => 'percent',
                'discount_value' => 10,
            ]
        );

        $expected = 200_000 - intval(200_000 * 10 / 100);

        $this->assertSame($expected, $this->service->calculateFinalPriceProductVariant($variant));
    }

    public function test_calculate_final_price_product_variant_uses_campaign_fixed_amount_when_item_empty(): void
    {
        [$product, $variant] = $this->createProductWithVariant(['price' => 150_000], ['price' => 150_000]);

        $this->createActiveFlashSale(
            $product,
            $variant,
            [
                'flash_price' => null,
                'discount_percent' => null,
                'discount_amount' => null,
            ],
            [
                'discount_type' => 'fixed',
                'discount_value' => 20_000,
            ]
        );

        $this->assertSame(130_000, $this->service->calculateFinalPriceProductVariant($variant));
    }

    public function test_calculate_final_price_product_variant_prefers_flash_price_type(): void
    {
        [$product, $variant] = $this->createProductWithVariant(['price' => 300_000], ['price' => 300_000]);

        $this->createActiveFlashSale($product, $variant, [
            'flash_price' => 120_000,
            'discount_percent' => 50,
            'discount_amount' => 10_000,
        ]);

        $this->assertSame(120_000, $this->service->calculateFinalPriceProductVariant($variant));
    }

    public function test_calculate_final_price_product_variant_returns_base_price_when_not_on_flash_sale(): void
    {
        $variant = ProductVariant::factory()->create(['price' => 77_000]);

        $this->assertSame(77_000, $this->service->calculateFinalPriceProductVariant($variant));
    }

    public function test_calculate_final_price_product_variant_uses_variant_price_when_no_flash_and_product_differs(): void
    {
        $product = Product::factory()->create(['price' => 120_000]);
        $variant = ProductVariant::factory()->create([
            'product_id' => $product->id,
            'price' => 55_000,
        ]);

        $this->assertSame(55_000, $this->service->calculateFinalPriceProductVariant($variant));
    }

    private function createProductWithVariant(array $productAttributes = [], array $variantAttributes = []): array
    {
        $product = Product::factory()->create($productAttributes);
        $variant = ProductVariant::factory()->create(array_merge([
            'product_id' => $product->id,
        ], $variantAttributes));

        return [$product, $variant];
    }

    private function createActiveFlashSale(
        Product $product,
        ProductVariant $variant,
        array $itemOverrides = [],
        array $campaignOverrides = []
    ): FlashSaleItem {
        $campaign = FlashSaleCampaign::factory()->create(array_merge([
            'status' => 'active',
            'start_at' => Carbon::now()->subDay(),
            'end_at' => Carbon::now()->addDay(),
            'discount_type' => 'fixed',
            'discount_value' => 0,
        ], $campaignOverrides));

        $attributes = array_merge([
            'campaign_id' => $campaign->id,
            'product_id' => $product->id,
            'variant_id' => $variant->id,
            'flash_price' => null,
            'discount_percent' => null,
            'discount_amount' => null,
            'flash_quantity' => 10,
            'sold_quantity' => 0,
            'status' => 'active',
        ], $itemOverrides);

        return FlashSaleItem::factory()->create($attributes);
    }

    private function flushFlashSaleCache(): void
    {
        $reflection = new \ReflectionClass(FlashSaleService::class);
        $property = $reflection->getProperty('cache');
        $property->setAccessible(true);
        $property->setValue(null, []);
    }
}
