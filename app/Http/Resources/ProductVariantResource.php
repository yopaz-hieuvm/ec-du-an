<?php

namespace App\Http\Resources;

use App\Support\ImageUrl;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductVariantResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $galleryPaths = $this->relationLoaded('images')
            ? $this->images->pluck('url')
            : collect();

        $gallery = ImageUrl::many(
            $galleryPaths->isNotEmpty() ? $galleryPaths : [$this->image_url],
            's3'
        );

        $finalPrice = (int) ($this->final_price ?? $this->price ?? 0);
        $variantFlashSale = $this->flash_sale ?? [];

        return [
            'id' => $this->id,
            'sku' => $this->sku,
            'name' => $this->name,
            'price' => (int) $this->price,
            'price_display' => MoneyFormatter::formatCurrency($finalPrice),
            'old_price' => $this->old_price !== null ? (int) $this->old_price : null,
            'old_price_display' => $this->old_price !== null
                ? MoneyFormatter::formatCurrency((int) $this->old_price)
                : null,
            'stock' => $this->stock,
            'image_url' => ImageUrl::from($this->image_url, 's3'),
            'primary_image' => $gallery[0] ?? null,
            'gallery' => $gallery,
            'is_default' => (bool) $this->is_default,
            'attribute_value_ids' => $this->when(
                $this->relationLoaded('attributeValues'),
                fn () => $this->attributeValues->pluck('id')
            ),
            'final_price' => $finalPrice,
            'flash_sale' => $variantFlashSale,
        ];
    }
}
