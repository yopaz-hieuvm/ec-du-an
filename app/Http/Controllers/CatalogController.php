<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResource;
use App\Models\Brand;
use App\Models\Category;
use App\Services\CatalogFilters;
use App\Services\CatalogMeta;
use App\Services\CatalogProducts;
use App\Services\CatalogSort;
use App\Support\Breadcrumbs\BreadcrumbBuilder;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CatalogController extends Controller
{
    public function __construct(
        private CatalogFilters $catalogFilters,
        private CatalogSort $catalogSort,
        private CatalogProducts $catalogProducts,
        private CatalogMeta $catalogMeta,
        private BreadcrumbBuilder $breadcrumbs,
    ) {}

    public function products(Request $request, ?Brand $brand = null)
    {
        $category = $this->resolveSearchCategory($request);
        $filters = $this->catalogFilters->make($request, $category, 'search');

        $sort = $this->catalogSort->resolve($request);
        $products = $this->catalogProducts->paginate($request, $filters, $sort, $category);
        $meta = $this->catalogMeta->build($category);

        $breadcrumbs = $this->resolveCatalogBreadcrumbs($category, $brand);
        $responseData = $this->buildResponse(
            $request,
            $category,
            $filters,
            $sort,
            $products,
            $meta,
            $breadcrumbs,
            'search'
        );

        return Inertia::render('Catalog/Page', $responseData);
    }

    public function index(Request $request, $slug, $id)
    {
        $category = Category::findOrFail($id);
        $filters = $this->catalogFilters->make($request, $category, 'category');
        // return $filters;
        $sort = $this->catalogSort->resolve($request);
        $products = $this->catalogProducts->paginate($request, $filters, $sort, $category);
        $meta = $this->catalogMeta->build($category);

        $breadcrumbs = $this->resolveCatalogBreadcrumbs($category, null);
        $responseData = $this->buildResponse(
            $request,
            $category,
            $filters,
            $sort,
            $products,
            $meta,
            $breadcrumbs,
            'category'
        );

        return Inertia::render('Catalog/Page', $responseData);
    }

    private function buildResponse(
        Request $request,
        ?Category $category,
        $filters,
        $sort,
        $products,
        $meta,
        array $breadcrumbs,
        string $pageType
    ) {
        return [
            'filters' => $filters,
            'sortOptions' => $this->catalogSort->options($request, $sort),

            'products' => \App\Http\Resources\ProductCardResource::collection($products),
            'pagination' => [
                'total' => $products->total(),
                'per_page' => $products->perPage(),
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'from' => $products->firstItem(),
                'to' => $products->lastItem(),
                'has_more_pages' => $products->hasMorePages(),
            ],

            'meta' => $meta,
            'category' => $category ? new CategoryResource($category) : null,
            'breadcrumbs' => $breadcrumbs,
            'pageType' => $pageType,
        ];
    }

    private function resolveCatalogBreadcrumbs(?Category $category, ?Brand $brand): array
    {
        if ($category) {
            return $this->breadcrumbs->forCategory($category);
        }

        if ($brand) {
            return $this->breadcrumbs->forBrand($brand);
        }

        return array_merge($this->breadcrumbs->homepage(), [
            [
                'label' => 'Products',
                'href' => null,
            ],
        ]);
    }

    private function resolveSearchCategory(Request $request): ?Category
    {
        $categoryId = $request->query('category_id');

        if ($categoryId === null || ! is_numeric($categoryId)) {
            return null;
        }

        return Category::query()
            ->where('is_active', true)
            ->find((int) $categoryId);
    }
}
