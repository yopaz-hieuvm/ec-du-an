<?php

namespace App\Http\Resources;

use App\Support\ImageUrl;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class PostResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->name,
            'excerpt' => $this->description ?? Str::limit($this->content ?? '', 120),
            'category' => $this->category?->name ?? 'ECommerce',
            'date' => optional($this->created_at)->format('d M, Y'),
            'tags' => is_array($this->tags) ? $this->tags : [],
            'image' => ImageUrl::from($this->image_url, 's3', 'https://placehold.co/600x400?text=News'),
            'href' => '/news/'.$this->slug,
        ];
    }
}
