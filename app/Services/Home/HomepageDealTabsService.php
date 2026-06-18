<?php

namespace App\Services\Home;

use App\Http\Resources\ProductCardResource;
use App\Models\Product;
use Illuminate\Http\Request;

class HomepageDealTabsService
{
    /**
     * Build deal tabs with random products for Hot Deals, Best Seller and Top Rated.
     *
     * @return array<int, array<string, mixed>>
     */
    public function build(Request $request, int $perTab = 9): array
    {
        $tabDefinitions = [
            ['id' => 'hot-deals', 'label' => 'Hot Deals'],
            ['id' => 'best-seller', 'label' => 'Best Seller'],
            ['id' => 'top-rated', 'label' => 'Top Rated'],
        ];

        $totalNeeded = $perTab * count($tabDefinitions);

        $products = Product::query()
            ->withDefault()
            ->active()
            ->limit($totalNeeded)
            ->get();

        $chunks = $products->chunk($perTab)->values();

        return collect($tabDefinitions)
            ->map(function (array $tab, int $index) use ($chunks, $request) {
                $productsForTab = $chunks->get($index, collect());

                return [
                    'id' => $tab['id'],
                    'label' => $tab['label'],
                    'products' => $productsForTab
                        ->map(fn (Product $product) => ProductCardResource::make($product)->resolve($request))
                        ->values()
                        ->all(),
                ];
            })
            ->values()
            ->all();
    }
}
