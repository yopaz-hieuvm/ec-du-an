<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\Seller;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $name = fake()->words(3, true);

        return [
            'seller_id' => Seller::factory(),
            'brand_id' => null,
            'name' => $name,
            'name_km' => fake()->optional()->word(),
            'slug' => Str::slug($name).'-'.fake()->unique()->numerify('###'),
            'description' => fake()->sentence(),
            'description_km' => null,
            'content' => fake()->paragraph(),
            'content_km' => null,
            'image_url' => 'products/'.fake()->uuid().'.png',
            'type' => 'simple',
            'price' => fake()->numberBetween(1000, 10000),
            'old_price' => null,
            'stock' => fake()->numberBetween(10, 100),
            'rate' => fake()->randomFloat(2, 0, 5),
            'sold' => fake()->numberBetween(0, 100),
            'reviews_count' => fake()->numberBetween(0, 50),
            'is_active' => true,
            'is_hot' => false,
            'specs' => [],
            'specs_km' => [],
            'related_product_ids' => [],
        ];
    }
}
