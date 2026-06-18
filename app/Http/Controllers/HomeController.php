<?php

namespace App\Http\Controllers;

use App\Http\Resources\BrandResource;
use App\Http\Resources\PostResource;
use App\Models\Brand;
use App\Models\Post;
use App\Services\Home\HomepageDealTabsService;
use App\Services\Home\HomepageMetaService;
use App\Services\Home\HomepageTestimonialsService;
use App\Services\Marketing\MarketingBannerService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HomeController extends Controller
{
    public function __construct(
        private readonly HomepageMetaService $metaService,
        private readonly HomepageDealTabsService $dealTabsService,
        private readonly HomepageTestimonialsService $testimonialsService,
        private readonly MarketingBannerService $marketingBannerService
    ) {}

    public function __invoke(Request $request)
    {
        $topCategories = \App\Queries\CategoryQuery::rootFeaturedActiveOrdered();
        $featuredProducts = \App\Services\FeaturedProductsFetcher::fetch(
            $request,
            \App\Models\FeaturedProduct::TYPE_FEATURED,
            10,
        );
        $hotDealProducts = \App\Services\FeaturedProductsFetcher::fetch(
            $request,
            \App\Models\FeaturedProduct::TYPE_HOT_DEAL,
            3,
        );
        $bestSellerProducts = \App\Services\FeaturedProductsFetcher::fetch(
            $request,
            \App\Models\FeaturedProduct::TYPE_BEST_SELLER,
            3,
        );
        $topRatedProducts = \App\Services\FeaturedProductsFetcher::fetch(
            $request,
            \App\Models\FeaturedProduct::TYPE_TOP_RATED,
            3,
        );
        $flashSaleCampaign = \App\Queries\FlashSaleQuery::getActiveCampaign();
        $flashSaleProducts = \App\Queries\FlashSaleQuery::getHomepageProducts(4);
        $heroBanner = $this->marketingBannerService->findActiveBannerForPlacement('hero_home', $request);
        $brands = Brand::query()
            ->where('is_active', true)
            ->where('is_featured', true)
            ->orderBy('name')->get();
        $latestPosts = Post::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->limit(3)
            ->get();

        return Inertia::render('Home', [
            'meta' => $this->metaService->meta(),
            'topCategories' => \App\Http\Resources\CategoryResource::collection($topCategories)->resolve($request),
            'featuredProducts' => $featuredProducts,
            'hotDealProducts' => $hotDealProducts,
            'bestSellerProducts' => $bestSellerProducts,
            'topRatedProducts' => $topRatedProducts,
            'flashSaleCampaign' => $flashSaleCampaign
                ? \App\Http\Resources\FlashSaleCampaignResource::make($flashSaleCampaign)->resolve($request)
                : null,
            'flashSaleProducts' => \App\Http\Resources\ProductCardResource::collection($flashSaleProducts)->resolve($request),
            'dealTabs' => $this->dealTabsService->build($request),
            'testimonials' => $this->testimonialsService->testimonials(),
            'brands' => BrandResource::collection($brands)->resolve($request),
            'latestNews' => PostResource::collection($latestPosts)->resolve($request),
            'heroBanner' => $heroBanner,
        ]);
    }
}
