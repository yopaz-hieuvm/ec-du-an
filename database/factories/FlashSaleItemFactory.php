<?php

namespace Database\Factories;

use App\Models\FlashSaleCampaign;
use App\Models\FlashSaleItem;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

class FlashSaleItemFactory extends Factory
{
    protected $model = FlashSaleItem::class;

    public function definition(): array
    {
        $campaignId = FlashSaleCampaign::query()->inRandomOrder()->value('id') ?? FlashSaleCampaign::factory()->create()->id;
        $usePrice = $this->faker->boolean;

        $flashQuantity = $this->faker->numberBetween(10, 100);

        $productId = Product::query()->inRandomOrder()->value('id')
            ?? Product::factory()->create()->id;

        $attributes = [
            'campaign_id' => $campaignId,
            'product_id' => $productId,
            'flash_quantity' => $flashQuantity,
            'sold_quantity' => $this->faker->numberBetween(0, $flashQuantity),
            'limit_per_user' => $this->faker->numberBetween(0, 2),
            'sort_order' => $this->faker->numberBetween(0, 100),
            'status' => 'active',
        ];

        if ($usePrice) {
            $attributes['flash_price'] = $this->faker->numberBetween(10000, 500000);
            $attributes['discount_percent'] = null;
            $attributes['discount_amount'] = null;
        } else {
            $attributes['flash_price'] = null;
            $attributes['discount_percent'] = $this->faker->numberBetween(10, 80);
            $attributes['discount_amount'] = null;
        }

        return $attributes;
    }
}
