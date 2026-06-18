<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\ResolvesLocalizedFields;
use App\Support\ImageUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Category
 */
class CategoryResource extends JsonResource
{
    use ResolvesLocalizedFields;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $localizedDescription = $this->localizedText($this->description, $this->description_km);

        return [
            'id' => $this->id,
            'name' => $this->localizedText($this->name, $this->name_km),
            'slug' => $this->slug,
            'icon' => $this->icon,
            'image' => ImageUrl::from($this->image_url),
            'url' => $this->url,
            'description' => $localizedDescription,
            'name_km' => $this->name_km,
            'description_km' => $this->description_km,
            'meta_title' => $this->localizedText(
                $this->meta_title ?? $this->name,
                $this->meta_title_km ?? $this->name_km
            ),
            'meta_title_km' => $this->meta_title_km,
            'meta_description' => $this->localizedText(
                $this->meta_description ?? $this->description,
                $this->meta_description_km ?? $this->description_km
            ),
            'meta_description_km' => $this->meta_description_km,
            'is_featured' => (bool) $this->is_featured,
            'highlight' => (bool) ($this->highlight ?? $this->is_featured),
            'display_order' => $this->display_order,
            'parent_id' => $this->parent_id,
        ];
    }
}
