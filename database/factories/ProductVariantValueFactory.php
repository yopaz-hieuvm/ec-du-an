<?php

namespace Database\Factories;

use App\Models\ProductAttributeValue;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;
use RuntimeException;

/**
 * @extends \Illuminate\Database\Eloquent\Factories.Factory<\App\Models\ProductVariantValue>
 */
class ProductVariantValueFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $variantId = ProductVariant::query()->inRandomOrder()->value('id');
        $attributeValueId = ProductAttributeValue::query()->inRandomOrder()->value('id');

        if (! $variantId || ! $attributeValueId) {
            throw new RuntimeException('Seed products, variants, and attribute values before creating variant values.');
        }

        return [
            'product_variant_id' => $variantId,
            'product_attribute_value_id' => $attributeValueId,
        ];
    }
}
