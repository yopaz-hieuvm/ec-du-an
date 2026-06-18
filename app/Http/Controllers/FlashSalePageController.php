<?php

namespace App\Http\Controllers;

use App\Http\Resources\FlashSaleCampaignResource;
use App\Http\Resources\ProductCardResource;
use App\Queries\FlashSaleQuery;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FlashSalePageController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $campaign = FlashSaleQuery::getActiveCampaign();
        $paginator = FlashSaleQuery::paginateProducts(12);

        $meta = [
            'title' => 'Flash Sale Deals - Metmall',
            'description' => 'Browse every live Metmall flash sale deal before the timer ends.',
            'image' => 'https://placehold.co/600x600?text=Flash+Sale',
        ];

        return Inertia::render('Products/FlashSale', [
            'meta' => $meta,
            'products' => ProductCardResource::collection($paginator),
            'flashSaleCampaign' => $campaign
                ? FlashSaleCampaignResource::make($campaign)->resolve($request)
                : null,
            'resultsCount' => $paginator->total(),
        ]);
    }
}
