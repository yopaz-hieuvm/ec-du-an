<?php

namespace App\Queries;

use App\Models\FlashSaleCampaign;
use App\Models\FlashSaleItem;
use App\Models\Product;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

final class FlashSaleQuery
{
    /**
     * Get the currently active flash sale campaign.
     */
    public static function getActiveCampaign(): ?FlashSaleCampaign
    {
        $now = now();

        return FlashSaleCampaign::query()
            ->where('status', 'active')
            ->where('start_at', '<=', $now)
            ->where('end_at', '>=', $now)
            ->first();
    }

    /**
     * Get all flash sale items for the active campaign.
     *
     * @return Collection|FlashSaleItem[]
     */
    public static function getActiveItems(): Collection
    {
        $campaign = self::getActiveCampaign();
        if (! $campaign) {
            return collect();
        }

        return $campaign->items()
            ->with(['product', 'campaign'])
            ->get();
    }

    /**
     * Get product IDs inside the active campaign (ordered by item id ascending).
     */
    public static function getActiveProductIds(): array
    {
        $campaign = self::getActiveCampaign();
        if (! $campaign) {
            return [];
        }

        return $campaign->items()
            ->orderBy('id')
            ->pluck('product_id')
            ->toArray();
    }

    /**
     * Get N flash sale products for homepage.
     */
    public static function getHomepageProducts(int $limit = 4): Collection
    {
        $ids = self::getActiveProductIds();
        if (empty($ids)) {
            return collect();
        }

        return Product::query()
            ->active()
            ->withDefault()
            ->whereIn('id', $ids)

            ->orderByRaw('FIELD(id, '.implode(',', $ids).')')
            ->limit($limit)
            ->get();
    }

    /**
     * Paginate all flash sale products for Flash Sale Page.
     */
    public static function paginateProducts(int $perPage = 24): LengthAwarePaginator
    {
        $ids = self::getActiveProductIds();
        if (empty($ids)) {
            return new LengthAwarePaginator([], 0, $perPage);
        }

        return Product::query()
            ->active()
            ->whereIn('id', $ids)
            ->withDefault()
            ->paginate($perPage);
    }
}
