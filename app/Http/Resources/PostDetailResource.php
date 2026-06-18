<?php

namespace App\Http\Resources;

use App\Support\ImageUrl;
use Illuminate\Http\Resources\Json\JsonResource;

class PostDetailResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->name,
            'excerpt' => $this->description ?? null,
            'content' => $this->content,
            'category' => $this->category?->name ?? 'ECommerce',
            'category_slug' => $this->category?->slug,
            'date' => optional($this->created_at)->format('d M, Y'),
            'tags' => is_array($this->tags) ? $this->tags : [],
            'image' => ImageUrl::from($this->image_url, 's3', 'https://placehold.co/1200x600?text=News'),
            'slug' => $this->slug,
        ];
    }
}
