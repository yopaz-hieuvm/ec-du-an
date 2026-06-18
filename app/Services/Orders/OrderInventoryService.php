<?php

namespace App\Services\Orders;

use App\Models\Checkout;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\SellerOrder;
use App\Models\SellerOrderItem;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class OrderInventoryService
{
    public function adjustForCheckout(Checkout $checkout): void
    {
        if ($this->hasInventoryAdjusted($checkout)) {
            return;
        }

        $items = $this->collectItems($checkout);

        if ($items->isEmpty()) {
            $this->markInventoryAdjusted($checkout);

            return;
        }

        $this->processItems($items);
        $this->markInventoryAdjusted($checkout);
    }

    private function hasInventoryAdjusted(Checkout $checkout): bool
    {
        $meta = $checkout->meta ?? [];

        return !empty($meta['inventory_adjusted']);
    }

    private function collectItems(Checkout $checkout): Collection
    {
        $checkout->loadMissing('sellerOrders.items');

        return $checkout->sellerOrders
            ->flatMap(fn(SellerOrder $sellerOrder) => $sellerOrder->items)
            ->filter(fn(SellerOrderItem $item) => $item->product_variant_id && (int) $item->quantity > 0)
            ->map(fn(SellerOrderItem $item) => [
                'variant_id' => $item->product_variant_id,
                'product_id' => $item->product_id,
                'quantity' => (int) $item->quantity,
            ]);
    }

    private function processItems(Collection $items): void
    {
        DB::transaction(function () use ($items) {
            $variantIds = $items->pluck('variant_id')->unique()->all();
            $variants = ProductVariant::query()
                ->whereIn('id', $variantIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');
            $productDeltas = [];

            foreach ($items as $item) {
                $variant = $variants->get($item['variant_id']);

                if (!$variant) {
                    throw new InvalidArgumentException("Variant {$item['variant_id']} not found.");
                }

                if ($variant->stock < $item['quantity']) {
                    throw new InvalidArgumentException("Variant {$variant->sku} is out of stock.");
                }

                $variant->stock -= $item['quantity'];
                $variant->sold = ($variant->sold ?? 0) + $item['quantity'];
                $variant->save();

                $productDeltas[$variant->product_id] = ($productDeltas[$variant->product_id] ?? 0) + $item['quantity'];
            }

            foreach ($productDeltas as $productId => $quantity) {
                $product = Product::query()
                    ->where('id', $productId)
                    ->lockForUpdate()
                    ->first();

                if (!$product) {
                    continue;
                }

                $newStock = ProductVariant::query()
                    ->where('product_id', $productId)
                    ->sum('stock');

                $product->stock = $newStock;
                $product->sold = ($product->sold ?? 0) + $quantity;
                $product->save();
            }
        });
    }

    private function markInventoryAdjusted(Checkout $checkout): void
    {
        $meta = $checkout->meta ?? [];

        if (!empty($meta['inventory_adjusted'])) {
            return;
        }

        $checkout->forceFill([
            'meta' => [
                ...$meta,
                'inventory_adjusted' => true,
            ],
        ])->save();
    }
}
