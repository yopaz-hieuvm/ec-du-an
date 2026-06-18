<?php

namespace App\Services\Orders;

use App\Models\Cart;
use App\Models\CartItem;

class CartService
{
    public function removeItemsById(array $cartItemIds): void
    {
        $items = CartItem::query()
            ->whereIn('id', $cartItemIds)
            ->get();

        $cartIds = $items->pluck('cart_id')->unique()->all();
        CartItem::query()->whereIn('id', $cartItemIds)->delete();
        $this->recalculateCarts($cartIds);
    }

    public function removeItemsByVariant(?int $userId, array $variantIds): void
    {
        if (! $userId) {
            return;
        }

        $carts = Cart::query()
            ->where('user_id', $userId)
            ->where('status', 'open')
            ->get();

        if ($carts->isEmpty()) {
            return;
        }

        $cartIds = $carts->pluck('id')->all();

        CartItem::query()
            ->whereIn('cart_id', $cartIds)
            ->whereIn('product_variant_id', $variantIds)
            ->delete();

        $this->recalculateCarts($cartIds);
    }

    private function recalculateCarts(array $cartIds): void
    {
        if (empty($cartIds)) {
            return;
        }

        // Totals are computed on read via CartResource; no persisted totals to recalc.
    }
}
