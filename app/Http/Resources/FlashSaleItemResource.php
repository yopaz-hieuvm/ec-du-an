<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FlashSaleItemResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        $item = $this->resource;

        return array_merge(
            ProductCardResource::make($item->product ?? null)->resolve($request),
            [
                'flash_sale_item_id' => $item->id,
                'flash_price' => $item->flash_price,
                'discount_amount' => $item->discount_amount,
                'discount_percent' => $item->discount_percent,
                'flash_quantity' => $item->flash_quantity,
                'sold_quantity' => (int) $item->sold_quantity,
                'limit_per_user' => $item->limit_per_user,
                'sort_order' => $item->sort_order,
            ],
        );
    }
}
