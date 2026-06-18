<?php

namespace App\Http\Resources;

use App\Support\ImageUrl;
use Illuminate\Http\Resources\Json\JsonResource;

class MarketingBannerItemResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array<string, mixed>
     */
    public function toArray($request): array
    {
        $imagePath = $this->uploadFile?->processed_medium_path
            ?? $this->uploadFile?->original_path;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
            'link_url' => $this->link_url,
            'open_in_new_tab' => (bool) $this->open_in_new_tab,
            'sort_order' => $this->sort_order,
            'status' => $this->status,
            'image_url' => ImageUrl::from(
                $imagePath,
                's3',
            ),
        ];
    }
}
