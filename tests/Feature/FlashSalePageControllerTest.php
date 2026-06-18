<?php

namespace Tests\Feature;

use App\Models\FlashSaleCampaign;
use App\Models\FlashSaleItem;
use App\Models\Product;
use App\Models\Seller;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FlashSalePageControllerTest extends TestCase
{
    public function test_flash_sale_page_returns_flash_sale_payload(): void
    {
        $seller = Seller::query()->create([
            'email' => 'flash-sale-seller@metmall.test',
            'shop_name' => 'Flash Seller',
            'name' => 'Flash Seller',
            'status' => 'active',
        ]);

        $product = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Flash Sale Product',
            'slug' => 'flash-sale-product',
            'description' => 'Fast deals.',
            'content' => 'Fast deals.',
            'image_url' => 'products/flash-sale.png',
            'type' => 'simple',
            'price' => 250_000,
            'old_price' => 290_000,
            'stock' => 30,
            'rate' => 4.9,
            'sold' => 11,
            'reviews_count' => 2,
            'is_active' => true,
            'is_hot' => true,
        ]);

        FlashSaleItem::query()->delete();
        FlashSaleCampaign::query()->delete();

        $campaign = FlashSaleCampaign::query()->create([
            'name' => 'Test Flash Sale',
            'slug' => 'test-flash-sale',
            'start_at' => now()->subDay(),
            'end_at' => now()->addDay(),
            'status' => 'active',
            'discount_type' => 'percent',
            'discount_value' => 20,
            'background_image' => null,
            'side_banner' => null,
            'top_banner' => null,
            'is_featured' => false,
            'priority' => 1,
        ]);

        FlashSaleItem::query()->create([
            'campaign_id' => $campaign->id,
            'product_id' => $product->id,
            'flash_price' => 199_000,
            'discount_percent' => null,
            'discount_amount' => null,
            'flash_quantity' => 100,
            'sold_quantity' => 5,
            'limit_per_user' => 2,
            'sort_order' => 0,
            'status' => 'active',
        ]);

        $this->get(route('flash-sale.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/FlashSale')
                ->has('products')
                ->where('products.data.0.slug', 'flash-sale-product')
                ->where('resultsCount', 1)
                ->where('meta.title', 'Flash Sale Deals - Metmall')
                ->where('flashSaleCampaign.id', $campaign->id));
    }
}
