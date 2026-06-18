<?php

namespace Tests\Feature;

use App\Models\FeaturedProduct;
use App\Models\Product;
use App\Models\Seller;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class FeaturedProductsControllerTest extends TestCase
{
    public function test_index_returns_featured_products(): void
    {
        $seller = Seller::query()->create([
            'email' => 'featured-seller@metmall.test',
            'shop_name' => 'Featured Seller',
            'name' => 'Featured Seller',
            'status' => 'active',
        ]);

        $product = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Featured Product',
            'slug' => 'featured-product',
            'description' => 'Curated featured product.',
            'content' => 'Curated featured product.',
            'image_url' => 'products/featured.png',
            'type' => 'simple',
            'price' => 199_000,
            'old_price' => 229_000,
            'stock' => 25,
            'rate' => 4.5,
            'sold' => 15,
            'reviews_count' => 6,
            'is_active' => true,
            'is_hot' => true,
        ]);

        FeaturedProduct::query()->delete();

        FeaturedProduct::query()->create([
            'product_id' => $product->id,
            'position' => 1,
            'started_at' => now()->subHour(),
            'ended_at' => now()->addHour(),
            'is_active' => true,
            'type' => FeaturedProduct::TYPE_FEATURED,
        ]);

        $this->get(route('products.featured'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/Featured')
                ->has('products')
                ->where('products.0.slug', 'featured-product')
                ->where('resultsCount', 1)
                ->where('meta.title', 'Featured Products - Metmall'));
    }
}
