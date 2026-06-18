<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\Shipping\ShippingService;
use App\Constants\ShippingServiceType;
use App\Services\Shipping\ViettelPostAdapter;

class ShippingController extends Controller
{

    public function __construct(private readonly ShippingService $shippingService)
    {
    }

    public function getService(Request $request, ShippingService $shippingService): JsonResponse
    {
        $payload = $request->validated();

        $providerKey = $payload['id'];

        if ($providerKey == ShippingServiceType::VIETTEL_POST->value) {
            $provider = new ViettelPostAdapter();
            $this->shippingService->setProvider($provider, $providerKey);
            $service = $shippingService->calcFee($payload);

            return response()->json($service);
        }

        return response()->json([]);
    }

    public function getServicePrice(Request $request, ShippingService $shippingService): JsonResponse
    {
        $payload = $request->validated();

        $providerKey = $payload['id'];
        $locale = $request->header('locale', 'en');

        $payload = array_merge($payload, [
            'locale' => $locale,
        ]);

        if ($providerKey == ShippingServiceType::VIETTEL_POST->value) {
            $provider = new ViettelPostAdapter();
            $this->shippingService->setProvider($provider, $providerKey);
            $service = $shippingService->calcFee($payload);

            return response()->json($service);
        }

        return response()->json([]);
    }

    public function updateStatusOrderVTP(Request $request, ShippingService $shippingService): JsonResponse
    {
        $payload = $request->validated();

        $providerKey = ShippingServiceType::VIETTEL_POST->value;
        $provider = new ViettelPostAdapter();
        $this->shippingService->setProvider($provider, $providerKey);
        $service = $shippingService->updateStatusOrder($payload);

        return response()->json($service);

    }

}
