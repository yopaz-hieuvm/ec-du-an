<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductCardResource;
use App\Services\ProductQuery;
use Illuminate\Http\Request;

class ProductSearchController extends Controller
{
    public function index(Request $request, ProductQuery $productQuery)
    {
        $results = $productQuery->search($request->input('q'));

        return ProductCardResource::collection($results);
    }
}
