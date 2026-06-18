<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<ProductVariant>
 */
class ProductVariantFactory extends Factory
{
    protected $model = ProductVariant::class;

    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'sku' => 'SKU-'.Str::upper(fake()->unique()->bothify('??####')),
            'name' => fake()->words(2, true),
            'price' => fake()->numberBetween(1000, 10000),
            'old_price' => null,
            'stock' => fake()->numberBetween(0, 100),
            'sold' => fake()->numberBetween(0, 100),
            'image_url' => 'variants/'.fake()->uuid().'.png',
            'is_default' => false,
            'is_active' => true,
        ];
    }
}
