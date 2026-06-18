<?php

namespace App\Http\Controllers;

use App\Models\FeaturedProduct;
use App\Services\FeaturedProductsFetcher;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FeaturedProductsController extends Controller
{
    public function index(Request $request)
    {
        $products = FeaturedProductsFetcher::fetch(
            $request,
            FeaturedProduct::TYPE_FEATURED,
        );

        $meta = [
            'title' => 'Featured Products - Metmall',
            'description' => 'Browse curated featured tech and lifestyle products at Metmall.',
            'image' => 'https://placehold.co/600x600?text=Featured+Products',
        ];

        return Inertia::render('Products/Featured', [
            'products' => $products,
            'resultsCount' => count($products),
            'meta' => $meta,
        ]);
    }
}
