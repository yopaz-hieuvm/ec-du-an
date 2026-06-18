<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\ResolvesLocalizedFields;
use App\Support\ImageUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SellerResource extends JsonResource
{
    use ResolvesLocalizedFields;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        if (! $this->resource) {
            return [];
        }

        return [
            'id' => $this->id,
            'name' => $this->shop_name ?? $this->name,
            'shop_name' => $this->shop_name,
            'contact_name' => $this->name,
            'image' => ImageUrl::from($this->image_url, 's3'),
            'logo_url' => $this->logo_url ?? null,
            'email' => $this->email,
            'phone' => $this->phone,
            'address' => $this->address,
            'status' => $this->status,
            'rating' => $this->rate ?? $this->rating ?? null,
            'reviews_count' => (int) ($this->reviews_count ?? $this->reviews_count ?? 0),
            'joined_at' => optional($this->created_at)->toAtomString(),
            'products_count' => (int) ($this->products_count ?? 0),
            'description' => $this->localizedText($this->description, $this->description_km),
            'content' => $this->content,
            'url' => route('stores.show', $this->id),
        ];
    }
}
