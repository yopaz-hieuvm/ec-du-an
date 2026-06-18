<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\ResolvesLocalizedFields;
use App\Models\Product;
use App\Support\ImageUrl;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductCardResource extends JsonResource
{
    use ResolvesLocalizedFields;

    /**
     * Additional context for the resource rendering.
     *
     * @var array<string, mixed>
     */
    protected array $context = [];

    /**
     * Instantiate the resource with optional context while preserving the base signature.
     *
     * @param  mixed  ...$parameters
     */
    public static function make(...$parameters): static
    {
        $resource = $parameters[0] ?? null;
        $context = $parameters[1] ?? [];

        return new static($resource, $context);
    }

    /**
     * Attach additional context to the resource.
     *
     * @param  array<string, mixed>  $context
     */
    public function withContext(array $context): self
    {
        $this->context = array_merge($this->context, $context);

        return $this;
    }

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var Product|null $product */
        $product = $this->resource;

        $price = (int) ($product?->price ?? 0);
        $oldPrice = $product?->old_price !== null ? (int) $product->old_price : 0;
        $gallery = $this->resolveImageGallery($product);
        $image = $gallery[0] ?? null;

        $finalPrice = (int) ($product->final_price ?? $price);

        return [
            'id' => $product?->id,
            // 'variantId' => $variant?->id,
            'name' => $this->localizedText($product?->name, $product?->name_km),
            'slug' => $product?->slug,
            'price' => $price,
            'price_display' => MoneyFormatter::formatCurrency($finalPrice),
            'old_price' => $oldPrice ?: null,
            'old_price_display' => $oldPrice ? MoneyFormatter::formatCurrency($oldPrice) : null,
            'discount' => MoneyFormatter::formatDiscount($price, $oldPrice),
            'rating' => (float) ($product?->rate ?? 0),
            'sold' => MoneyFormatter::formatSold((int) ($product?->sold ?? 0)),
            'image' => $image,
            'images' => $gallery,
            'reviews' => (int) ($product?->reviews_count ?? 0),
            'stockStatus' => ($product?->stock ?? 0) > 0 ? 'In Stock' : 'Out of Stock',
            'description' => $this->localizedText($product?->description, $product?->description_km),
            'is_hot' => $product?->is_hot,
            'type' => $product?->type ?? 'simple',
            'final_price' => $finalPrice,
            'is_flash_sale' => $product->flash_sale['is_flash_sale'] ?? false,
            'flash_sale' => $product->flash_sale,
            'url' => $product?->url(),
        ];
    }

    /**
     * Build an image gallery for the UI product card.
     *
     * @return array<int, string>
     */
    protected function resolveImageGallery(?Product $product): array
    {
        if ($product === null) {
            return [];
        }

        $paths = collect([
            $product->image_url,
        ]);

        $images = ImageUrl::many($paths, 's3');

        return $images ?: [];
    }

    /**
     * Normalize variant information for the frontend product card.
     *
     * @return array<string, mixed>
     */
}
