<?php

namespace App\Services\Marketing;

use App\Http\Resources\MarketingBannerResource;
use App\Models\MarketingBanner;
use App\Models\MarketingBannerItem;
use Illuminate\Http\Request;

class MarketingBannerService
{
    /**
     * Fetch an active banner for a placement with its active items.
     */
    public function findActiveBannerForPlacement(string $placement, Request $request): ?array
    {
        $banner = MarketingBanner::query()
            ->where('placement', $placement)
            ->active()
            ->with(['items' => function ($query) {
                $query
                    ->where('status', MarketingBannerItem::STATUS_ACTIVE)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->with('uploadFile');
            }])
            ->orderByDesc('start_at')
            ->orderByDesc('id')
            ->first();

        if (! $banner) {
            return null;
        }

        return MarketingBannerResource::make($banner)->resolve($request);
    }
}
