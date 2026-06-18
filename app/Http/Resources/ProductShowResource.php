<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\ResolvesLocalizedFields;
use App\Support\ImageUrl;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductShowResource extends JsonResource
{
    use ResolvesLocalizedFields;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $gallery = ImageUrl::many(
            collect([$this->image_url])
                ->merge(
                    $this->relationLoaded('variants')
                        ? $this->variants->flatMap(function ($variant) {
                            $images = collect();
                            if ($variant->image_url) {
                                $images->push($variant->image_url);
                            }
                            if ($variant->relationLoaded('images')) {
                                $images = $images->merge($variant->images->pluck('url'));
                            }

                            return $images;
                        })
                        : collect()
                ),
            's3'
        );

        $price = (int) ($this->price ?? 0);
        $finalPrice = (int) ($this->final_price ?? $price);

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->localizedText($this->name, $this->name_km),
            'description' => $this->localizedText($this->description, $this->description_km),
            'content' => $this->localizedText($this->content, $this->content_km),
            'price' => $price,
            'price_display' => MoneyFormatter::formatCurrency($finalPrice),
            'final_price' => $finalPrice,
            'has_flash_sale' => $this->flash_sale['is_flash_sale'] ?? false,
            'flash_sale' => $this->flash_sale,
            'old_price' => $this->old_price !== null ? (int) $this->old_price : null,
            'old_price_display' => $this->old_price !== null
                ? MoneyFormatter::formatCurrency((int) $this->old_price)
                : null,
            'stock' => $this->stock,
            'rate' => $this->rate,
            'sold' => $this->sold,
            'image' => $gallery[0] ?? ImageUrl::from($this->image_url, 's3', 'https://placehold.co/600x600?text=Product'),
            'gallery' => $gallery,
            'brand' => $this->brand?->name,
            'brand_slug' => $this->brand?->slug,
            'reviews' => (int) ($this->reviews_count ?? 0),
            'specs' => $this->localizedArray($this->specs, $this->specs_km),
        ];
    }
}
