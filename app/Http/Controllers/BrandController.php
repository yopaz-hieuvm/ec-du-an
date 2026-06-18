<?php

namespace App\Http\Controllers;

use App\Models\Brand;
use Illuminate\Http\Request;

class BrandController extends Controller
{
    public function show(Request $request, $slug, $id)
    {
        $brand = Brand::findOrFail($id);

        $request->merge(['brand' => $brand->id]);

        return app(CatalogController::class)->products($request, $brand);
    }
}
