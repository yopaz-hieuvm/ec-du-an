<?php

namespace App\Services;

use App\Models\FlashSaleCampaign;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Carbon;

final class FlashSaleService
{
    /**
     * Static in-request cache for flash sale results.
     * Ensures each product is processed only once per request.
     */
    private static array $cache = [];

    /**
     * Entry point: Returns flash sale info structure for a product.
     *
     * @param  Product  $product
     */
    public function getFlashSaleInfo($product): array
    {
        $id = $product->id;

        if (isset(self::$cache[$id])) {
            return self::$cache[$id];
        }

        return self::$cache[$id] = $this->compute($product);
    }

    /**
     * Internal: computes flash sale result without cache.
     *
     * @param  Product  $product
     */
    protected function compute($product): array
    {
        $now = now();

        // Avoid N+1 queries:
        // - `activeFlashSaleItem` may be lazy-loaded per product
        // - campaign lookup via `find()` would also be N+1
        // Ensure we have the active item + its campaign in one go when missing.
        $product->loadMissing([
            'activeFlashSaleItem.campaign',
        ]);

        $item = $product->activeFlashSaleItem;

        if (! $item) {
            return $this->empty($product);
        }

        $campaign = $item->campaign;

        if (! $campaign || ! $this->campaignIsActive($campaign, $now)) {
            return $this->empty($product);
        }

        return $this->buildResponse($product, $item, $campaign);
    }

    public function calculateFinalPriceProductVariant(ProductVariant $variant): int
    {
        $product = $variant->relationLoaded('product')
            ? $variant->product
            : $variant->product()->first();

        if (! $product) {
            return (int) ($variant->price ?? 0);
        }

        $flashInfo = $this->getFlashSaleInfo($product);

        if (! ($flashInfo['is_flash_sale'] ?? false)) {
            return (int) ($variant->price ?? 0);
        }

        $variantPrice = (int) ($variant->price ?? 0);
        $flashPrice = $flashInfo['flash_price'] ?? null;
        $discountType = $flashInfo['type'] ?? null;
        $discountAmount = (int) ($flashInfo['discount_amount'] ?? 0);
        $discountPercent = $flashInfo['discount_percent'] ?? null;

        if ($discountType === 'price' && $flashPrice !== null) {
            return (int) $flashPrice;
        }

        if ($discountType === 'amount' && $discountAmount > 0) {
            return max(0, $variantPrice - $discountAmount);
        }

        if ($discountType === 'percent' && $discountPercent) {
            $percentDiscount = intval($variantPrice * $discountPercent / 100);

            return max(0, $variantPrice - $percentDiscount);
        }

        return $variantPrice;
    }

    /**
     * Returns empty flash sale structure (for non-sale products).
     *
     * @param  Product  $product
     */
    protected function empty($product): array
    {
        return [
            'is_flash_sale' => false,
            'type' => null,
            'flash_price' => null,
            'discount_percent' => null,
            'original_price' => $product->price ?? 0,
            'final_price' => $product->price ?? 0,
            'discount_amount' => 0,
            'flash_quantity' => 0,
            'sold_quantity' => 0,
            'remaining_quantity' => 0,
            'percent_sold' => 0,
            'campaign_id' => null,
            'item_id' => null,
        ];
    }

    /**
     * Checks whether a flash sale campaign is active at the moment.
     */
    protected function campaignIsActive(FlashSaleCampaign $campaign, Carbon $now): bool
    {
        return $campaign->status === 'active'
            && $campaign->start_at <= $now
            && $campaign->end_at >= $now;
    }

    /**
     * Builds final flash sale response for an item + campaign pair.
     *
     * @param  Product  $product
     * @param  \App\Models\FlashSaleItem  $item
     * @param  FlashSaleCampaign  $campaign
     */
    protected function buildResponse($product, $item, $campaign): array
    {
        $basePrice = $product->price;
        $storedFlashPrice = $item->flash_price;
        $discountPercent = $item->discount_percent;
        $discountAmount = $item->discount_amount;

        if (
            ! $storedFlashPrice &&
            ! $discountPercent &&
            ! $discountAmount &&
            $campaign->discount_type &&
            $campaign->discount_value
        ) {
            if ($campaign->discount_type === 'percent') {
                $discountPercent = $campaign->discount_value;
            } elseif ($campaign->discount_type === 'fixed') {
                $discountAmount = $campaign->discount_value;
            }
        }

        if (! $storedFlashPrice && ! $discountPercent && ! $discountAmount) {
            return $this->empty($product);
        }

        $resolvedType = $storedFlashPrice ? 'price' : ($discountAmount ? 'amount' : 'percent');

        if ($storedFlashPrice) {
            $finalPrice = $storedFlashPrice;
            $resolvedDiscountAmount = max(0, $basePrice - $storedFlashPrice);
        } elseif ($discountAmount) {
            $resolvedDiscountAmount = max(0, $discountAmount);
            $finalPrice = max(0, $basePrice - $resolvedDiscountAmount);
        } else {
            $resolvedDiscountAmount = intval($basePrice * $discountPercent / 100);
            $finalPrice = max(0, $basePrice - $resolvedDiscountAmount);
        }

        $flashQty = $item->flash_quantity;
        $sold = $item->sold_quantity;
        $remain = $flashQty > 0 ? max(0, $flashQty - $sold) : null;
        $percentSold = $flashQty > 0 ? (($sold / $flashQty) * 100) : null;

        return [
            'is_flash_sale' => true,
            'type' => $resolvedType,
            'flash_price' => $storedFlashPrice,
            'discount_percent' => $discountPercent,
            'original_price' => $basePrice,
            'final_price' => $finalPrice,
            'discount_amount' => $resolvedDiscountAmount,
            'flash_quantity' => $flashQty,
            'sold_quantity' => $sold,
            'remaining_quantity' => $remain,
            'percent_sold' => $percentSold,
            'campaign_id' => $campaign->id,
            'item_id' => $item->id,
        ];
    }
}
