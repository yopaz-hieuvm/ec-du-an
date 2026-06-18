<?php

namespace App\Http\Resources;

use App\Models\Cart;
use App\Support\ImageUrl;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Cart
 */
class CartResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $sellers = [];
        $flattenedItems = [];
        $subtotal = 0;
        $selectedSubtotal = 0;

        foreach ($this->items as $item) {
            $variant = $item->variant;
            $product = $variant?->product ?? $item->product;
            $seller = $product?->seller;

            $sellerId = $seller?->id ?? 'metmall';
            $sellerName = $seller?->name ?? $seller?->shop_name ?? 'Metmall';
            $imagePath = $variant?->image_url ?? $product?->image_url;
            $itemName = $variant?->name ?: $product?->name ?: 'Product';
            $unitPrice = (int) ($variant?->final_price
                ?? $variant?->price
                ?? $product?->final_price
                ?? $product?->price
                ?? 0);
            $oldPrice = $variant?->old_price ?? $product?->old_price;
            $oldPrice = $oldPrice !== null ? (int) $oldPrice : null;
            $lineTotal = $unitPrice * (int) $item->quantity;
            $rawStock = $variant?->stock;
            $stockCount = is_numeric($rawStock) ? (int) $rawStock : null;
            $oldPriceFormatted = $oldPrice !== null ? MoneyFormatter::formatCurrency($oldPrice) : null;

            $itemPayload = [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'variant_id' => $item->product_variant_id,
                'quantity' => (int) $item->quantity,
                'is_selected' => (bool) $item->is_selected,
                'unit_price' => $unitPrice,
                'unit_price_formatted' => MoneyFormatter::formatCurrency($unitPrice),
                'old_price' => $oldPrice,
                'old_price_formatted' => $oldPriceFormatted,
                'old_price_display' => $oldPriceFormatted,
                'line_total' => $lineTotal,
                'line_total_formatted' => MoneyFormatter::formatCurrency($lineTotal),
                'name' => $itemName,
                'product_name' => $product?->name,
                'variant_name' => $variant?->name,
                'image' => ImageUrl::from($imagePath, 's3'),
                'color' => $variant?->color,
                'storage' => $variant?->storage,
                'seller_id' => $sellerId,
                'seller_name' => $sellerName,
                'stock' => $stockCount,
            ];

            if (! isset($sellers[$sellerId])) {
                $sellers[$sellerId] = [
                    'id' => $sellerId,
                    'name' => $sellerName,
                    'items' => [],
                ];
            }

            $sellers[$sellerId]['items'][] = $itemPayload;
            $flattenedItems[] = $itemPayload;
            $subtotal += $lineTotal;
            $selectedSubtotal += $item->is_selected ? $lineTotal : 0;
        }

        $grandTotal = $selectedSubtotal;

        return [
            'sellers' => array_values($sellers),
            'items_flat' => $flattenedItems,
            'totals' => [
                'subtotal' => $subtotal,
                'subtotal_formatted' => MoneyFormatter::formatCurrency($subtotal),
                'selected_subtotal' => $selectedSubtotal,
                'selected_subtotal_formatted' => MoneyFormatter::formatCurrency($selectedSubtotal),
                'grand_total' => $grandTotal,
                'grand_total_formatted' => MoneyFormatter::formatCurrency($grandTotal),
            ],
        ];
    }
}
