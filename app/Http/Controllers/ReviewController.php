<?php

namespace App\Http\Controllers;

use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\SellerOrder;
use App\Models\SellerOrderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'reviews' => ['required', 'array', 'min:1'],
            'reviews.*.item_id' => ['nullable', 'integer', 'exists:seller_order_items,id'],
            'reviews.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'reviews.*.product_variant_id' => ['nullable', 'integer', 'exists:product_variants,id'],
            'reviews.*.rating' => ['required', 'integer', 'min:1', 'max:5'],
            'reviews.*.content' => ['required', 'string', 'max:1000'],
            'reviews.*.gallery' => ['array'],
            'reviews.*.gallery.*' => ['integer', 'exists:upload_files,id'],
            'reviews.*.video_id' => ['nullable', 'integer', 'exists:upload_files,id'],
        ]);

        $userId = $request->user()->id;
        $ratedOrderIds = $this->resolveRatedOrderIds($validated['reviews'], $userId);

        $created = [];

        DB::transaction(function () use ($validated, $userId, &$created, $ratedOrderIds) {
            foreach ($validated['reviews'] as $reviewPayload) {
                $productId = (int) $reviewPayload['product_id'];
                $productVariantId = $this->resolveVariantId($productId, $reviewPayload['product_variant_id'] ?? null);
                $gallery = $reviewPayload['gallery'] ?? [];
                $hasImage = is_array($gallery) && count($gallery) > 0;

                $created[] = Review::query()->create([
                    'product_id' => $productId,
                    'product_variant_id' => $productVariantId,
                    'user_id' => $userId,
                    'rating' => $reviewPayload['rating'],
                    'content' => $reviewPayload['content'],
                    'gallery' => $gallery,
                    'video_id' => $reviewPayload['video_id'] ?? null,
                    'status' => 'pending',
                    'has_image' => $hasImage,
                    'like_count' => 0,
                    'published_at' => null,
                ]);
            }

            $this->markOrdersAsRated($ratedOrderIds);
        });

        return response()->json([
            'message' => 'Reviews submitted successfully.',
            'data' => collect($created)->map(fn ($review) => [
                'id' => $review->id,
                'product_id' => $review->product_id,
                'product_variant_id' => $review->product_variant_id,
                'rating' => $review->rating,
                'content' => $review->content,
            ]),
        ], 201);
    }

    private function resolveVariantId(int $productId, ?int $productVariantId): int
    {
        if ($productVariantId) {
            $variant = ProductVariant::query()
                ->where('id', $productVariantId)
                ->where('product_id', $productId)
                ->first();

            if ($variant) {
                return $variant->id;
            }
        }

        $fallback = ProductVariant::query()
            ->where('product_id', $productId)
            ->orderBy('id')
            ->first();

        if (! $fallback) {
            throw ValidationException::withMessages([
                'reviews' => ['No product variants found for the selected product.'],
            ]);
        }

        return $fallback->id;
    }

    /**
     * @param  array<int, array<string, mixed>>  $reviews
     * @return array<int, int>
     */
    private function resolveRatedOrderIds(array $reviews, int $userId): array
    {
        $itemIds = collect($reviews)
            ->pluck('item_id')
            ->filter()
            ->map(fn ($itemId) => (int) $itemId)
            ->unique();

        if ($itemIds->isEmpty()) {
            return [];
        }

        return SellerOrderItem::query()
            ->whereIn('id', $itemIds)
            ->whereHas('sellerOrder', fn ($query) => $query->where('user_id', $userId))
            ->pluck('seller_order_id')
            ->unique()
            ->map(fn ($orderId) => (int) $orderId)
            ->all();
    }

    /**
     * @param  array<int, int>  $sellerOrderIds
     */
    private function markOrdersAsRated(array $sellerOrderIds): void
    {
        if (empty($sellerOrderIds)) {
            return;
        }

        SellerOrder::query()
            ->whereIn('id', $sellerOrderIds)
            ->get()
            ->each(function (SellerOrder $order) {
                $meta = $order->meta ?? [];

                if (! empty($meta['is_rated'])) {
                    return;
                }

                $order->forceFill([
                    'meta' => [
                        ...$meta,
                        'is_rated' => true,
                    ],
                ])->save();
            });
    }
}
