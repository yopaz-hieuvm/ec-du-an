<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\InteractsWithCompare;
use App\Http\Resources\CompareResource;
use App\Models\CompareList;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CompareController extends Controller
{
    use InteractsWithCompare;

    public function show(Request $request): JsonResponse
    {
        $list = $this->resolveCompareList($request);
        $list->loadMissing('items.product.seller', 'items.variant');

        return $this->respondWithList($list, $request);
    }

    public function addVariant(Request $request, ProductVariant $variant): JsonResponse
    {
        $variant->loadMissing('product.seller');

        $list = $this->resolveCompareList($request);
        $list->addVariant($variant);
        $list->load('items.product.seller', 'items.variant');

        return $this->respondWithList($list, $request);
    }

    public function addProduct(Request $request, Product $product): JsonResponse
    {
        $product->loadMissing('variants', 'seller');

        $list = $this->resolveCompareList($request);
        $list->addProduct($product);
        $list->load('items.product.seller', 'items.variant');

        return $this->respondWithList($list, $request);
    }

    public function removeItem(Request $request, string $reference): JsonResponse
    {
        $list = $this->findCompareList($request);

        abort_unless($list, 404, 'Compare item not found.');

        $item = $list->items()
            ->where(function ($query) use ($reference) {
                $query
                    ->whereKey($reference)
                    ->orWhere('product_id', $reference)
                    ->orWhere('product_variant_id', $reference);
            })
            ->first();

        abort_unless($item, 404, 'Compare item not found.');

        $item->delete();
        $list->load('items.product.seller', 'items.variant');

        return $this->respondWithList($list, $request);
    }

    protected function respondWithList(CompareList $list, Request $request): JsonResponse
    {
        $response = (new CompareResource($list))->response();

        if ($request->cookie('compare_token') !== $list->token) {
            $response->withCookie(
                cookie(
                    name: 'compare_token',
                    value: $list->token,
                    minutes: 60 * 24 * 30,
                    path: '/',
                    domain: config('session.domain'),
                    secure: (bool) config('session.secure', false),
                    httpOnly: true,
                    raw: false,
                    sameSite: config('session.same_site', 'lax')
                )
            );
        }

        return $response;
    }
}
