<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WishlistControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withMiddleware();
    }

    public function test_show_returns_ok(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->getJson('/api/wishlist')->assertSuccessful();
    }

    public function test_add_variant_adds_item(): void
    {
        $user = User::factory()->create();
        $variant = ProductVariant::factory()->create([
            'is_active' => true,
        ]);

        $response = $this->actingAs($user)->postJson(
            route('api.wishlist.add', ['variant' => $variant->id])
        );
        $response->assertSuccessful();

        $this->assertDatabaseHas('wishlist_items', [
            'product_variant_id' => $variant->id,
            'product_id' => $variant->product_id,
        ]);
    }

    public function test_add_product_adds_item(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->has(ProductVariant::factory()->state(['is_default' => true, 'is_active' => true]))->create([
            'is_active' => true,
        ]);

        $response = $this->actingAs($user)->postJson(
            route('api.wishlist.add_product', ['product' => $product->id])
        );
        $response->assertSuccessful();

        $this->assertDatabaseHas('wishlist_items', [
            'product_id' => $product->id,
        ]);
    }

    public function test_remove_item_deletes_row(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->has(ProductVariant::factory()->state(['is_default' => true, 'is_active' => true]))->create([
            'is_active' => true,
        ]);

        $this->actingAs($user)->postJson(
            route('api.wishlist.add_product', ['product' => $product->id])
        )->assertSuccessful();
        $itemId = \App\Models\WishlistItem::query()->value('id');

        $this->actingAs($user)->deleteJson(
            route('api.wishlist.item.remove', ['item' => $itemId])
        )->assertSuccessful();
        $this->assertDatabaseMissing('wishlist_items', ['id' => $itemId]);
    }
}
