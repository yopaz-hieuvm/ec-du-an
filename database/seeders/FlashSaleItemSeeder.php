<?php

namespace Database\Seeders;

use App\Models\FlashSaleCampaign;
use App\Models\FlashSaleItem;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;

class FlashSaleItemSeeder extends Seeder
{
    private const DEFAULT_DISCOUNT_PERCENT = 10;

    private const LAST_PRODUCT_DISCOUNT_AMOUNT = 9_900;

    public function run(): void
    {
        $campaigns = FlashSaleCampaign::all();
        $products = Product::query()
            ->active()

            ->orderByDesc('id')
            ->limit(30)
            ->get();
        $lastProduct = Product::query()
            ->orderByDesc('id')
            ->first();

        if ($products->isEmpty() || $campaigns->isEmpty()) {
            return;
        }

        if ($lastProduct && ! $products->contains('id', $lastProduct->id)) {
            $products->push($lastProduct);
        }

        $faker = fake('en_US');
        $productList = $products->values();

        foreach ($campaigns as $campaign) {
            foreach ($productList as $index => $product) {
                $flashQuantity = $faker->numberBetween(10, 100);
                $soldQuantity = Arr::random([
                    0,
                    $flashQuantity,
                    (int) floor($flashQuantity / 2),
                ]);

                $itemAttributes = [
                    'campaign_id' => $campaign->id,
                    'product_id' => $product->id,
                    'flash_quantity' => $flashQuantity,
                    'sold_quantity' => $soldQuantity,
                    'limit_per_user' => $faker->numberBetween(0, 2),
                    'sort_order' => $faker->numberBetween(0, 100),
                    'status' => 'active',
                    'discount_amount' => null,
                ];

                if ($lastProduct && $product->id === $lastProduct->id) {
                    $itemAttributes['flash_price'] = null;
                    $itemAttributes['discount_percent'] = null;
                    $itemAttributes['discount_amount'] = self::LAST_PRODUCT_DISCOUNT_AMOUNT;
                    $itemAttributes['sort_order'] = 0;
                } else {
                    $itemAttributes['flash_price'] = null;
                    $itemAttributes['discount_percent'] = self::DEFAULT_DISCOUNT_PERCENT;
                }

                FlashSaleItem::query()->updateOrCreate(
                    [
                        'campaign_id' => $campaign->id,
                        'product_id' => $product->id,
                    ],
                    $itemAttributes
                );
            }
        }
    }
}
