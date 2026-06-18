<?php

namespace App\Http\Resources;

use App\Models\FlashSaleCampaign;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Carbon;

class FlashSaleCampaignResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        $campaign = $this->resource;

        if (! $campaign) {
            return [];
        }

        return [
            // 'campaign' => [
            'id' => $campaign->id,
            'name' => $campaign->name,
            'start_at' => $campaign->start_at,
            'end_at' => $campaign->end_at,
            'status' => $campaign->status,
            'background_image' => $campaign->background_image,
            'side_banner' => $campaign->side_banner,
            'top_banner' => $campaign->top_banner,
            'countdown' => $this->buildCountdown($campaign),
            // ],
            // 'products' => FlashSaleItemResource::collection($campaign->items),

        ];
    }

    private function buildCountdown(FlashSaleCampaign $campaign): array
    {
        $now = Carbon::now();
        $end = $campaign->end_at;
        $remainingSeconds = 0;

        if ($end && $end->greaterThan($now)) {
            $remainingSeconds = (int) $now->diffInSeconds($end);
        }

        $hours = intdiv($remainingSeconds, 3600);
        $minutes = intdiv($remainingSeconds % 3600, 60);
        $seconds = $remainingSeconds % 60;

        return [
            ['label' => 'Hours', 'value' => str_pad((string) $hours, 2, '0', STR_PAD_LEFT)],
            ['label' => 'Mins', 'value' => str_pad((string) $minutes, 2, '0', STR_PAD_LEFT)],
            ['label' => 'Secs', 'value' => str_pad((string) $seconds, 2, '0', STR_PAD_LEFT)],
        ];
    }
}
