<?php

namespace App\Http\Controllers;

use App\Models\FeaturedProduct;
use App\Services\FeaturedProductsFetcher;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BestDealPageController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $products = FeaturedProductsFetcher::fetch(
            $request,
            FeaturedProduct::TYPE_HOT_DEAL
        );

        $meta = [
            'title' => 'Best Deals',
            'description' => 'Discover today\'s best deals, curated for Metmall shoppers.',
            'image' => 'https://placehold.co/600x600?text=Best+Deals',
        ];

        return Inertia::render('Products/BestDeals', [
            'meta' => $meta,
            'products' => $products,
        ]);
    }
}
