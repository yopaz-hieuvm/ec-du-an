<?php

namespace Database\Factories;

use App\Models\ProductAttribute;
use Illuminate\Database\Eloquent\Factories\Factory;
use RuntimeException;

/**
 * @extends \Illuminate\Database\Eloquent\Factories.Factory<\App\Models\ProductAttributeValue>
 */
class ProductAttributeValueFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $attributeId = ProductAttribute::query()->inRandomOrder()->value('id');

        if (! $attributeId) {
            throw new RuntimeException('No product attributes available; seed attributes before creating values.');
        }

        return [
            'product_attribute_id' => $attributeId,
            'value' => fake()->unique()->word(),
            'hex_code' => null,
            'image_url' => null,
            'name_km' => null,
        ];
    }
}
