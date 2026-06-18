<?php

namespace App\Http\Resources;

use App\Models\Wishlist;
use App\Support\ImageUrl;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Wishlist
 */
class WishlistResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'items' => $this->items
                ->map(fn ($item) => $this->transformItem($item))
                ->values()
                ->all(),
        ];
    }

    /**
     * @param  \App\Models\WishlistItem  $item
     * @return array<string, mixed>
     */
    protected function transformItem($item): array
    {
        $product = $item->product;
        $variant = $item->variant;
        $priceValue = (int) ($variant?->final_price
            ?? $variant?->price
            ?? $product?->final_price
            ?? $product?->price
            ?? 0);
        $oldPriceValue = match (true) {
            $variant?->old_price !== null => (int) $variant->old_price,
            $product?->old_price !== null => (int) $product->old_price,
            default => null,
        };
        $imagePath = $variant?->image_url ?? $product?->image_url;
        $imageUrl = ImageUrl::from($imagePath, 's3', $imagePath)
            ?? 'https://placehold.co/400x400?text=Wishlist';
        $referenceKey = $variant?->id
            ? sprintf('variant:%s', $variant->id)
            : ($product?->id ? sprintf('product:%s', $product->id) : sprintf('item:%s', $item->id));

        return [
            'id' => $item->id,
            'referenceKey' => $referenceKey,
            'productId' => $product?->id,
            'variantId' => $variant?->id,
            'name' => $product?->name ?? $variant?->name ?? 'Product',
            'url' => $variant?->url() ?? $product?->url(),
            'image' => $imageUrl,
            'priceValue' => $priceValue,
            'price_display' => MoneyFormatter::formatCurrency($priceValue),
            'oldPriceValue' => $oldPriceValue,
            'old_price_display' => $oldPriceValue !== null ? MoneyFormatter::formatCurrency($oldPriceValue) : null,
            'seller' => $product?->seller ? [
                'id' => $product->seller->id,
                'name' => $product->seller->shop_name ?? $product->seller->name,
            ] : null,
            'created_at' => $item->created_at?->toDateTimeString(),
            'stock' => $variant?->stock ?? $product?->stock,
        ];
    }
}
