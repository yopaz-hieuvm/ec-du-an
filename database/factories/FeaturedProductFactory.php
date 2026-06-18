<?php

namespace Database\Factories;

use App\Models\FeaturedProduct;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<FeaturedProduct>
 */
class FeaturedProductFactory extends Factory
{
    protected $model = FeaturedProduct::class;

    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'position' => fake()->numberBetween(1, 10),
            'started_at' => now()->subDay(),
            'ended_at' => now()->addDay(),
            'is_active' => true,
            'type' => FeaturedProduct::TYPE_FEATURED,
        ];
    }
}
