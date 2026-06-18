<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\ResolvesLocalizedFields;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Category
 */
class MenuCategoryResource extends JsonResource
{
    use ResolvesLocalizedFields;

    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        $children = collect($this->whenLoaded('children', []))
            ->filter(fn (Category $category) => (bool) $category->is_active)
            ->values();

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->localizedText($this->name, $this->name_km),
            'icon' => $this->icon,
            'url' => $this->url,
            'display_order' => $this->display_order,
            'is_featured' => (bool) $this->is_featured,
            'featured' => $this->featured ?? null,
            'children' => static::collection($children),
        ];
    }
}
