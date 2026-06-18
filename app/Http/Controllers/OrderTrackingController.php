<?php

namespace App\Http\Controllers;

use App\Http\Resources\OrderTrackingResource;
use App\Models\SellerOrder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderTrackingController extends Controller
{
    public function index(Request $request): Response
    {
        $orderNumber = trim((string) $request->query('order_number', ''));
        $orderPayload = null;

        if ($orderNumber !== '') {
            $order = SellerOrder::query()
                ->with(['items', 'statusHistories'])
                ->where('seller_order_number', $orderNumber)
                ->first();

            if ($order) {
                $orderPayload = (new OrderTrackingResource($order))
                    ->toArray($request);
            }
        }

        return Inertia::render('Orders/Track', [
            'orderNumber' => $orderNumber,
            'order' => $orderPayload,
        ]);
    }
}
