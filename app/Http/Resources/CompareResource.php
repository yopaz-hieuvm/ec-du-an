<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\ResolvesLocalizedFields;
use App\Models\CompareList;
use App\Support\ImageUrl;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin CompareList
 */
class CompareResource extends JsonResource
{
    use ResolvesLocalizedFields;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {

        return [
            'id' => $this->id,
            'items' => $this->items->map(fn ($item) => $this->transformItem($item))->values()->all(),
        ];
    }

    protected function transformItem($item): array
    {

        $product = $item->product;
        $brand = $product?->brand;
        $brandName = $brand ? $this->localizedText($brand->name, $brand->name_km) : null;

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
        $productName = $product
            ? $this->localizedText($product->name, $product->name_km, $product->name)
            : null;
        $stockCount = $variant?->stock ?? $product?->stock;

        return [
            'id' => $item->id,
            'productId' => $product?->id,
            'variantId' => $variant?->id,
            'name' => $productName ?? $variant?->name ?? 'Product',
            'url' => $variant?->url() ?? $product?->url(),
            'image' => ImageUrl::from($imagePath, 's3', $imagePath),
            'price_display' => MoneyFormatter::formatCurrency($priceValue),
            'priceValue' => $priceValue,
            'old_price_display' => $oldPriceValue !== null ? MoneyFormatter::formatCurrency($oldPriceValue) : null,
            'rating' => round((float) ($product?->rate ?? 0), 1),
            'sold' => $product?->sold,
            'stock' => $stockCount !== null ? (int) $stockCount : null,
            'seller' => $product?->seller ? [
                'id' => $product->seller->id,
                'name' => $product->seller->shop_name ?? $product->seller->name,
            ] : null,
            'brand' => $brandName,
            'description' => $product
                ? $this->localizedText($product->description, $product->description_km)
                : null,
        ];
    }
}
