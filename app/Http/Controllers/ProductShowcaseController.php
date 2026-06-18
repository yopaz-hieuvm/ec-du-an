<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResource;
use App\Http\Resources\ProductAttributeResource;
use App\Http\Resources\ProductCardResource;
use App\Http\Resources\ProductShowResource;
use App\Http\Resources\ProductVariantResource;
use App\Http\Resources\ReviewResource;
use App\Http\Resources\SellerResource;
use App\Models\Product;
use App\Models\Review;
use App\Support\Breadcrumbs\BreadcrumbBuilder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ProductShowcaseController extends Controller
{
    private const REVIEWS_PER_PAGE = 10;

    public function __construct(private BreadcrumbBuilder $breadcrumbs) {}

    public function show(Request $request, string $slug, $id)
    {
        $product = Product::query()
            ->with([
                'seller',
                'productAttributes.values',
                'variants.attributeValues',
                'variants.images',
                'categories',
                'brand',
            ])
            ->findOrFail($id);

        if ($product->slug !== $slug) {
            return redirect()->route('product.show', [
                'slug' => $product->slug,
                'id' => $product->id,
            ]);
        }

        $responseData = $this->buildProductResponse($product);
        $responseData = array_merge($responseData, $this->buildReviewResponse($request, $product));
        $responseData['initialTab'] = $this->resolveInitialTab($request, $product);
        $productPayload = $responseData['product'] ?? [];
        $responseData['meta'] = [
            'title' => $productPayload['name'] ?? $product->name,
            'description' => Str::limit(
                $productPayload['description'] ?? $product->description ?? '',
                160
            ),
            'image' => $productPayload['image'] ?? $product->image_url,
        ];
        $responseData['breadcrumbs'] = $this->breadcrumbs->forProduct($product);

        return Inertia::render('Products/Show', $responseData);
    }

    public function quickView(Product $product): JsonResponse
    {
        $responseData = $this->buildProductResponse($product, includeRelatedProducts: false);

        return response()->json($responseData);
    }

    protected function buildProductResponse(Product $product, bool $includeRelatedProducts = true): array
    {
        $product->loadMissing([
            'seller',
            'productAttributes.values',
            'variants.attributeValues',
            'variants.images',
            'categories',
            'brand',
        ]);

        $productPayload = ProductShowResource::make($product)->resolve();

        $productPayload['attributes'] = ProductAttributeResource::collection(
            $product->productAttributes
        )->resolve();

        $productPayload['variants'] = ProductVariantResource::collection(
            $product->variants
        )->resolve();

        $productPayload['seller'] = SellerResource::make(
            $product->seller
        )->resolve();

        $productPayload['categories'] = CategoryResource::collection(
            $product->categories
        )->resolve();

        $defaultVariantId = $product->variants
            ->firstWhere('is_default', true)?->id ?? $product->variants->first()?->id;

        $response = [
            'product' => $productPayload,
            'default_variant_id' => $defaultVariantId,
        ];

        if ($includeRelatedProducts) {
            $response['relatedProducts'] = ProductCardResource::collection(
                $this->resolveRelatedProducts($product)
            )->resolve();
        }

        return $response;
    }

    private function buildReviewResponse(Request $request, Product $product): array
    {
        $ratingFilter = $this->normalizeRatingFilter($request->query('review_rating'));
        $withPicture = $request->boolean('review_with_picture');

        $baseQuery = Review::query()
            ->where('product_id', $product->id)
            ->where('status', 'published');

        $summary = $this->buildReviewSummary(clone $baseQuery);

        $reviewsQuery = clone $baseQuery;

        if ($ratingFilter !== null) {
            $reviewsQuery->where('rating', $ratingFilter);
        }

        if ($withPicture) {
            $reviewsQuery->where('has_image', true);
        }

        $reviews = $reviewsQuery
            ->with(['user', 'productVariant'])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(self::REVIEWS_PER_PAGE);

        $user = $request->user();
        if ($user) {
            $reviewIds = $reviews->getCollection()->pluck('id');
            $likedReviewIds = DB::table('review_likes')
                ->where('user_id', $user->id)
                ->whereIn('review_id', $reviewIds)
                ->pluck('review_id')
                ->map(fn ($id) => (int) $id)
                ->all();

            $reviews->getCollection()->transform(function ($review) use ($likedReviewIds) {
                $review->setAttribute('is_liked', in_array($review->id, $likedReviewIds, true));

                return $review;
            });
        }

        $queryParams = $request->except('page');
        $queryParams['tab'] = 'reviews';

        if ($ratingFilter !== null) {
            $queryParams['review_rating'] = (string) $ratingFilter;
        } else {
            unset($queryParams['review_rating']);
        }

        if ($withPicture) {
            $queryParams['review_with_picture'] = '1';
        } else {
            unset($queryParams['review_with_picture']);
        }

        $reviews->appends($queryParams);

        $reviewPayload = ReviewResource::collection($reviews)
            ->response($request)
            ->getData(true);

        return [
            'reviews' => $reviewPayload,
            'reviewFilters' => [
                'rating' => $ratingFilter !== null ? (string) $ratingFilter : 'all',
                'with_picture' => $withPicture,
            ],
            'reviewSummary' => $summary,
        ];
    }

    private function buildReviewSummary($baseQuery): array
    {
        $ratingCounts = (clone $baseQuery)
            ->selectRaw('rating, COUNT(*) as count')
            ->groupBy('rating')
            ->pluck('count', 'rating');

        $breakdown = collect([5, 4, 3, 2, 1])
            ->map(fn ($stars) => [
                'stars' => $stars,
                'count' => (int) ($ratingCounts[$stars] ?? 0),
            ])
            ->values()
            ->all();

        $ratingTotal = array_sum(array_column($breakdown, 'count'));
        $ratingScoreTotal = array_reduce(
            $breakdown,
            fn ($sum, $row) => $sum + ($row['stars'] * $row['count']),
            0
        );

        $averageRating = $ratingTotal > 0 ? $ratingScoreTotal / $ratingTotal : 0;
        $withPictureCount = (clone $baseQuery)->where('has_image', true)->count();

        return [
            'rating_breakdown' => $breakdown,
            'rating_total' => $ratingTotal,
            'average_rating' => $averageRating,
            'with_picture_count' => $withPictureCount,
        ];
    }

    private function normalizeRatingFilter($rating): ?int
    {
        if ($rating === null || $rating === '' || $rating === 'all') {
            return null;
        }

        $value = (int) $rating;

        if ($value < 1 || $value > 5) {
            return null;
        }

        return $value;
    }

    private function resolveInitialTab(Request $request, Product $product): ?string
    {
        $tab = $request->query('tab');
        $allowedTabs = ['description', 'reviews'];

        $hasSpecs = is_array($product->specs) && count($product->specs) > 0;
        if ($hasSpecs) {
            $allowedTabs[] = 'specification';
        }

        return is_string($tab) && in_array($tab, $allowedTabs, true) ? $tab : null;
    }

    private function resolveRelatedProducts(Product $product): Collection
    {
        $relatedIds = collect($product->related_product_ids ?? [])
            ->filter(fn ($id) => $id !== null && $id !== '')
            ->map(fn ($id) => (int) $id)
            ->values()
            ->all();

        $baseQuery = Product::query()
            ->active()
            ->withDefault()
            ->where('id', '!=', $product->id);

        $relatedProducts = collect();

        if (! empty($relatedIds)) {
            $relatedProducts = (clone $baseQuery)
                ->whereIn('id', $relatedIds)
                ->orderByRaw('FIELD(id, '.implode(',', $relatedIds).')')
                ->get();
        }

        $remaining = 10 - $relatedProducts->count();

        if ($remaining <= 0 || $product->categories->isEmpty()) {
            return $relatedProducts->take(10);
        }

        $categoryProducts = (clone $baseQuery)
            ->whereHas('categories', function ($categoryQuery) use ($product) {
                $categoryQuery->whereIn('categories.id', $product->categories->pluck('id'));
            })
            ->whereNotIn('id', $relatedProducts->pluck('id'))
            ->limit($remaining)
            ->get();

        return $relatedProducts->concat($categoryProducts);
    }
}
