<?php

namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

use App\Services\Shipping\ShippingLocationService;

class ShippingLocationController extends Controller
{
    public function __construct(private readonly ShippingLocationService $shippingLocationService)
    {
    }

    public function getProvince(Request $request, string $countryCode, ShippingLocationService $shippingLocationService): JsonResponse
    {
        $locale = $request->header('locale', 'en');
        $data = $shippingLocationService->getProvince(['countryCode' => $countryCode, 'locale' => $locale]);
        return response()->json($data);
    }

    public function getLocationLevel(Request $request, ShippingLocationService $shippingLocationService): JsonResponse
    {
        $countryCode = $request->route('countryCode');
        $level = $request->route('level');
        $locationCode = $request->route('locationCode');
        $locale = $request->header('locale', 'en');

        $data = $shippingLocationService->getLocationLevel([
            'countryCode' => $countryCode,
            'level' => $level,
            'locationCode' => $locationCode,
            'locale' => $locale
        ]);
        return response()->json($data);
    }

    public function getPostOffice(Request $request, ShippingLocationService $shippingLocationService): JsonResponse
    {
        $codeLocation = $request->query('codeLocation');
        $locale = $request->header('locale', 'en');

        $data = $shippingLocationService->getPostOffice([
            'codeLocation' => $codeLocation,
            'locale' => $locale
        ]);
        return response()->json($data);
    }

}