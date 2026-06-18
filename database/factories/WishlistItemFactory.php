<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Wishlist;
use App\Models\WishlistItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WishlistItem>
 */
class WishlistItemFactory extends Factory
{
    protected $model = WishlistItem::class;

    public function definition(): array
    {
        $product = Product::query()->whereHas('variants')->inRandomOrder()->first();
        $variant = $product?->variants()->inRandomOrder()->first();

        return [
            'wishlist_id' => Wishlist::factory(),
            'product_id' => $product?->id ?? Product::factory(),
            'product_variant_id' => $variant?->id ?? ProductVariant::factory(),
        ];
    }
}
