<?php

namespace App\Http\Resources;

use App\Support\ImageUrl;
use Illuminate\Http\Resources\Json\JsonResource;

class TestimonialResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array<string, mixed>
     */
    public function toArray($request): array
    {
        return [
            'name' => $this->name,
            'image_url' => ImageUrl::from(
                $this->image_url,
                's3',
                $this->image_url,
            ),
            'content' => $this->content,
            'rating' => $this->rating,
            'language' => $this->language,
        ];
    }
}
