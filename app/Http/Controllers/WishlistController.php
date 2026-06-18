<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\InteractsWithWishlist;
use App\Http\Resources\WishlistResource;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Wishlist;
use App\Models\WishlistItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    use InteractsWithWishlist;

    public function show(Request $request): JsonResponse
    {
        $wishlist = $this->resolveWishlist($request);
        $wishlist->loadMissing('items.product.seller', 'items.variant');

        return $this->respondWithWishlist($wishlist, $request);
    }

    public function addVariant(Request $request, ProductVariant $variant): JsonResponse
    {
        abort_unless($variant->is_active, 404, 'Variant unavailable.');

        $variant->loadMissing('product.seller');

        $wishlist = $this->resolveWishlist($request);
        $wishlist->addVariant($variant);
        $wishlist->load('items.product.seller', 'items.variant');

        return $this->respondWithWishlist($wishlist, $request);
    }

    public function addProduct(Request $request, Product $product): JsonResponse
    {
        abort_unless($product->is_active, 404, 'Product unavailable.');

        $product->loadMissing('variants', 'seller');

        $wishlist = $this->resolveWishlist($request);
        $wishlist->addProduct($product);
        $wishlist->load('items.product.seller', 'items.variant');

        return $this->respondWithWishlist($wishlist, $request);
    }

    public function removeItem(Request $request, WishlistItem $item): JsonResponse
    {
        $wishlist = $this->findWishlist($request);

        abort_unless($wishlist && $item->wishlist_id === $wishlist->id, 404, 'Wishlist item not found.');

        $item->delete();
        $wishlist->load('items.product.seller', 'items.variant');

        return $this->respondWithWishlist($wishlist, $request);
    }

    protected function respondWithWishlist(Wishlist $wishlist, Request $request): JsonResponse
    {
        return (new WishlistResource($wishlist))->response();
    }
}
