<?php

namespace App\Http\Resources;

use App\Support\ImageUrl;
use Illuminate\Http\Resources\Json\JsonResource;

class BrandResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'image' => ImageUrl::from($this->image_url, 's3'),
            'is_active' => (bool) $this->is_active,
        ];
    }
}
