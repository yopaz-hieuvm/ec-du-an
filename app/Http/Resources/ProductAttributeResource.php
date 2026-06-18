<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\ResolvesLocalizedFields;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductAttributeResource extends JsonResource
{
    use ResolvesLocalizedFields;

    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $values = $this->whenLoaded('values');

        return [
            'id' => $this->id,
            'name' => $this->localizedText($this->name, $this->name_km),
            'code' => $this->code,
            'is_visual' => $this->is_visual,
            'values' => [
                'data' => $values
                    ? ProductAttributeValueResource::collection($values)->resolve()
                    : [],
            ],
        ];
    }
}
