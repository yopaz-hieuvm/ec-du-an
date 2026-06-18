<?php

namespace App\Http\Resources;

use App\Models\DraftCheckout;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin DraftCheckout
 */
class DraftCheckoutResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $currency = app()->bound(\App\Support\CurrencyContext::class)
            ? app(\App\Support\CurrencyContext::class)->displayCurrency
            : strtoupper(config('currency.default', config('currency.base', 'USD')));
        $items = $this->items ?? collect();
        $subtotal = $items->sum('line_total');

        return [
            'id' => $this->id,
            'token' => $this->token,
            'expires_at' => $this->expires_at,
            'status' => $this->status,
            'currency' => $currency,
            'items' => $items->map(static function ($item) use ($currency) {
                return [
                    'id' => $item->id,
                    'cart_item_id' => $item->cart_item_id,
                    'product_id' => $item->product_id,
                    'variant_id' => $item->variant_id,
                    'quantity' => (int) $item->qty,
                    'unit_price' => (int) $item->unit_price,
                    'unit_price_formatted' => MoneyFormatter::formatCurrency((int) $item->unit_price, $currency),
                    'line_total' => (int) $item->line_total,
                    'line_total_formatted' => MoneyFormatter::formatCurrency((int) $item->line_total, $currency),
                    'product_snapshot' => $item->product_snapshot,
                ];
            })->values(),
            'sellers' => $this->when(isset($this->sellers), $this->sellers),
            'totals' => [
                'subtotal' => $subtotal,
                'subtotal_formatted' => MoneyFormatter::formatCurrency($subtotal, $currency),
                'grand_total' => $subtotal,
                'grand_total_formatted' => MoneyFormatter::formatCurrency($subtotal, $currency),
            ],
        ];
    }
}
