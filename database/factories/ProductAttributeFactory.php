<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ProductAttribute>
 */
class ProductAttributeFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->randomElement(['Color', 'Size', 'Storage', 'Style', 'Material']);
        $productId = Product::query()->inRandomOrder()->value('id');

        if (! $productId) {
            throw new RuntimeException('No products available; seed products before creating attributes.');
        }

        return [
            'product_id' => $productId,
            'name' => $name,
            'code' => Str::slug($name).'-'.fake()->unique()->lexify('??'),
            'is_visual' => false,
        ];
    }
}
