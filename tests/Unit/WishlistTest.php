<?php

namespace Tests\Unit;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Wishlist;
use Tests\TestCase;

class WishlistTest extends TestCase
{
    public function test_add_variant_updates_single_record(): void
    {
        $wishlist = Wishlist::factory()->create();
        $variant = ProductVariant::factory()->create();

        $wishlist->addVariant($variant);
        $wishlist->addVariant($variant);

        $this->assertDatabaseCount('wishlist_items', 1);
        $this->assertDatabaseHas('wishlist_items', [
            'wishlist_id' => $wishlist->id,
            'product_variant_id' => $variant->id,
        ]);
    }

    public function test_add_product_uses_loaded_default_variant(): void
    {
        $wishlist = Wishlist::factory()->create();
        $product = Product::factory()->create();
        $defaultVariant = ProductVariant::factory()->create([
            'product_id' => $product->id,
            'is_default' => true,
        ]);

        $product->load('variants');

        $wishlist->addProduct($product);

        $this->assertDatabaseHas('wishlist_items', [
            'wishlist_id' => $wishlist->id,
            'product_variant_id' => $defaultVariant->id,
        ]);
    }

    public function test_add_product_records_product_without_variant_when_missing_default(): void
    {
        $wishlist = Wishlist::factory()->create();
        $product = Product::factory()->create();
        ProductVariant::factory()->create([
            'product_id' => $product->id,
            'is_default' => false,
        ]);

        $wishlist->addProduct($product);

        $this->assertDatabaseHas('wishlist_items', [
            'wishlist_id' => $wishlist->id,
            'product_id' => $product->id,
            'product_variant_id' => null,
        ]);
    }

    public function test_scope_active_filters_inactive(): void
    {
        Wishlist::factory()->create(['is_active' => true]);
        Wishlist::factory()->create(['is_active' => false]);

        $this->assertCount(1, Wishlist::active()->get());
    }
}
