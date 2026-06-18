<?php

namespace App\Services;

use App\Http\Resources\ProductCardResource;
use App\Models\FeaturedProduct;
use App\Models\Product;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

final class FeaturedProductsFetcher
{
    private function __construct() {}

    /**
     * Retrieve the featured products payload for the homepage.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function fetch(Request $request, string $type = FeaturedProduct::TYPE_FEATURED, int $limit = 0): array
    {
        $slotIds = self::activeSlotProductIds($type);

        if ($slotIds->isEmpty()) {
            return [];
        }

        $products = Product::query()
            ->active()
            ->whereIn('id', $slotIds->all())
            ->withDefault()
            ->get()
            ->keyBy('id');

        $orderedProducts = $slotIds
            ->map(fn ($productId) => $products->get($productId))
            ->filter()
            ->values();

        if ($limit > 0) {
            $orderedProducts = $orderedProducts->take($limit);
        }

        return ProductCardResource::collection($orderedProducts)->toArray($request);
    }

    /**
     * Build the base featured product query with status and schedule scopes applied.
     */
    private static function activeSlotProductIds(string $type): Collection
    {
        $now = Carbon::now();

        // First retrieve active featured product slot IDs
        $slotIds = FeaturedProduct::query()
            ->active()
            ->forType($type)
            ->visible($now)
            ->orderBy('position')
            ->pluck('product_id');

        return $slotIds;
    }
}
