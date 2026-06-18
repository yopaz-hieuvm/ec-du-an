<?php

namespace Database\Factories;

use App\Models\CompareItem;
use App\Models\CompareList;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<CompareItem>
 */
class CompareItemFactory extends Factory
{
    protected $model = CompareItem::class;

    public function definition(): array
    {
        $product = Product::query()->whereHas('variants')->inRandomOrder()->first();
        $variant = $product?->variants()->inRandomOrder()->first();

        return [
            'compare_list_id' => CompareList::factory(),
            'product_id' => $product?->id ?? Product::factory(),
            'product_variant_id' => $variant?->id ?? ProductVariant::factory(),
        ];
    }
}
