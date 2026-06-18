<?php

namespace Tests\Unit;

use App\Models\FeaturedProduct;
use App\Models\Product;
use App\Models\Seller;
use App\Services\FeaturedProductsFetcher;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Tests\TestCase;

class FeaturedProductsFetcherTest extends TestCase
{
    public function test_fetch_returns_products_sorted_by_slot_position(): void
    {
        $seller = Seller::query()->create([
            'email' => 'featured-order-seller+'.Str::uuid().'@metmall.test',
            'shop_name' => 'Featured Order Seller',
            'name' => 'Featured Order Seller',
            'status' => 'active',
        ]);

        $first = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'First Position Product',
            'slug' => 'first-position-product',
            'description' => 'First product.',
            'content' => 'First product.',
            'type' => 'simple',
            'price' => 100_000,
            'old_price' => 130_000,
            'stock' => 10,
            'rate' => 4.6,
            'sold' => 12,
            'reviews_count' => 4,
            'is_active' => true,
            'is_hot' => true,
        ]);

        $second = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Second Position Product',
            'slug' => 'second-position-product',
            'description' => 'Second product.',
            'content' => 'Second product.',
            'type' => 'simple',
            'price' => 90_000,
            'old_price' => 110_000,
            'stock' => 5,
            'rate' => 4.2,
            'sold' => 3,
            'reviews_count' => 3,
            'is_active' => true,
            'is_hot' => false,
        ]);

        FeaturedProduct::query()->delete();

        FeaturedProduct::query()->create([
            'product_id' => $second->id,
            'position' => 2,
            'started_at' => now()->subHour(),
            'ended_at' => now()->addHour(),
            'is_active' => true,
            'type' => FeaturedProduct::TYPE_FEATURED,
        ]);

        FeaturedProduct::query()->create([
            'product_id' => $first->id,
            'position' => 1,
            'started_at' => now()->subHour(),
            'ended_at' => now()->addHour(),
            'is_active' => true,
            'type' => FeaturedProduct::TYPE_FEATURED,
        ]);

        $response = FeaturedProductsFetcher::fetch(Request::create('/', 'GET'), FeaturedProduct::TYPE_FEATURED);

        $slugs = array_map(fn ($item) => $item['slug'] ?? null, $response);

        $this->assertSame(['first-position-product', 'second-position-product'], $slugs);
    }

    public function test_fetch_respects_limit_even_if_slot_product_inactive(): void
    {
        $seller = Seller::query()->create([
            'email' => 'featured-limit-seller+'.Str::uuid().'@metmall.test',
            'shop_name' => 'Featured Limit Seller',
            'name' => 'Featured Limit Seller',
            'status' => 'active',
        ]);

        $first = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Limit First',
            'slug' => 'limit-first',
            'description' => 'First product.',
            'content' => 'First product.',
            'type' => 'simple',
            'price' => 100_000,
            'old_price' => 130_000,
            'stock' => 10,
            'rate' => 4.0,
            'sold' => 5,
            'reviews_count' => 2,
            'is_active' => true,
            'is_hot' => false,
        ]);

        $second = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Limit Second',
            'slug' => 'limit-second',
            'description' => 'Second product.',
            'content' => 'Second product.',
            'type' => 'simple',
            'price' => 90_000,
            'old_price' => 110_000,
            'stock' => 5,
            'rate' => 3.5,
            'sold' => 3,
            'reviews_count' => 1,
            'is_active' => false,
            'is_hot' => false,
        ]);

        $third = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Limit Third',
            'slug' => 'limit-third',
            'description' => 'Third product.',
            'content' => 'Third product.',
            'type' => 'simple',
            'price' => 120_000,
            'old_price' => 150_000,
            'stock' => 8,
            'rate' => 4.1,
            'sold' => 8,
            'reviews_count' => 3,
            'is_active' => true,
            'is_hot' => true,
        ]);

        $fourth = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Limit Fourth',
            'slug' => 'limit-fourth',
            'description' => 'Fourth product.',
            'content' => 'Fourth product.',
            'type' => 'simple',
            'price' => 140_000,
            'old_price' => 160_000,
            'stock' => 6,
            'rate' => 4.3,
            'sold' => 10,
            'reviews_count' => 4,
            'is_active' => true,
            'is_hot' => true,
        ]);

        FeaturedProduct::query()->delete();

        FeaturedProduct::query()->create([
            'product_id' => $first->id,
            'position' => 1,
            'started_at' => now()->subHour(),
            'ended_at' => now()->addHour(),
            'is_active' => true,
            'type' => FeaturedProduct::TYPE_FEATURED,
        ]);

        FeaturedProduct::query()->create([
            'product_id' => $second->id,
            'position' => 2,
            'started_at' => now()->subHour(),
            'ended_at' => now()->addHour(),
            'is_active' => true,
            'type' => FeaturedProduct::TYPE_FEATURED,
        ]);

        FeaturedProduct::query()->create([
            'product_id' => $third->id,
            'position' => 3,
            'started_at' => now()->subHour(),
            'ended_at' => now()->addHour(),
            'is_active' => true,
            'type' => FeaturedProduct::TYPE_FEATURED,
        ]);

        FeaturedProduct::query()->create([
            'product_id' => $fourth->id,
            'position' => 4,
            'started_at' => now()->subHour(),
            'ended_at' => now()->addHour(),
            'is_active' => true,
            'type' => FeaturedProduct::TYPE_FEATURED,
        ]);

        $response = FeaturedProductsFetcher::fetch(
            Request::create('/', 'GET'),
            FeaturedProduct::TYPE_FEATURED,
            3,
        );

        $slugs = array_map(fn ($item) => $item['slug'] ?? null, $response);

        $this->assertSame(['limit-first', 'limit-third', 'limit-fourth'], $slugs);
    }
}
