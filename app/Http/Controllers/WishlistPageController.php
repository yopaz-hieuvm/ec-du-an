<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\InteractsWithWishlist;
use App\Http\Resources\WishlistResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WishlistPageController extends Controller
{
    use InteractsWithWishlist;

    public function __invoke(Request $request): Response
    {
        $wishlist = $this->resolveWishlist($request);
        $wishlist->load('items.product.seller', 'items.variant');

        return Inertia::render('Wishlist/Index', [
            'wishlist' => (new WishlistResource($wishlist))->resolve($request),
        ]);
    }
}
