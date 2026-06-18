<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductCardResource;
use App\Http\Resources\SellerResource;
use App\Models\Seller;
use App\Services\CatalogFilters;
use App\Services\CatalogProducts;
use App\Services\CatalogSort;
use App\Support\Breadcrumbs\BreadcrumbBuilder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SellerController extends Controller
{
    public function __construct(
        private CatalogFilters $catalogFilters,
        private CatalogProducts $catalogProducts,
        private CatalogSort $catalogSort,
        private BreadcrumbBuilder $breadcrumbs,
    ) {}

    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $status = $request->query('status');
        $perPage = (int) $request->query('per_page', 12);
        $perPage = max(6, min($perPage, 24));

        $query = Seller::query();

        if ($search !== '') {
            $wildcard = sprintf('%%%s%%', $search);
            $query->where('shop_name', 'like', $wildcard);
        }

        if (in_array($status, ['active', 'inactive'], true)) {
            $query->where('status', $status);
        } else {
            $status = null;
        }

        $query->orderByRaw("CASE WHEN status = 'active' THEN 0 ELSE 1 END");
        $query->orderBy('shop_name');

        $sellers = $query
            ->paginate($perPage)
            ->appends($request->query());

        return Inertia::render('Stores/Index', [
            'sellers' => SellerResource::collection($sellers),
            'filters' => [
                'search' => $search,
                'status' => $status,
                'per_page' => $perPage,
            ],
            'meta' => [
                'title' => 'Discover trusted Metmall sellers',
                'description' => 'Meet curated storefronts selected by Metmall for tech, lifestyle, and home essentials.',
                'image' => 'https://placehold.co/600x600?text=Stores',
            ],
        ]);
    }

    public function show(Request $request, Seller $seller): Response
    {
        $filters = $this->catalogFilters->make($request, null);
        $sort = $this->catalogSort->resolve($request);
        $paginator = $this->catalogProducts->paginate($request, $filters, $sort, null, $seller);

        $sellerName = $seller->shop_name ?? $seller->name ?? 'Metmall seller';
        $sellerUrl = $request->url();

        $breadcrumbs = $this->breadcrumbs->forSeller($seller);

        return Inertia::render('Stores/Show', [
            'filters' => $filters,
            'products' => ProductCardResource::collection($paginator),
            'meta' => [
                'title' => sprintf('%s | Metmall Storefront', $sellerName),
                'description' => sprintf('Explore the latest products from %s on Metmall.', $sellerName),
                'image' => $seller->logo_url ?? 'https://placehold.co/600x600?text=Store',
            ],
            'seller' => new SellerResource($seller),
            'category' => [
                'id' => null,
                'slug' => null,
                'name' => $sellerName,
                'url' => $sellerUrl,
            ],
            'breadcrumbs' => $breadcrumbs,
        ]);
    }
}
