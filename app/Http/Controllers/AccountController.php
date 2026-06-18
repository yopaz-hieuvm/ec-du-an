<?php

namespace App\Http\Controllers;

use App\Http\Requests\AccountOrderRequest;
use App\Http\Requests\ProfileUpdateRequest;
use App\Http\Resources\AddressResource;
use App\Http\Resources\NotificationResource;
use App\Http\Resources\OrderTrackingResource;
use App\Http\Resources\SellerOrderResource;
use App\Models\Notification;
use App\Models\SellerOrder;
use App\Models\UserAddress;
use App\Services\CambodiaLocationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class AccountController extends Controller
{
    public function overview(): Response
    {
        return Inertia::render('Account/Overview');
    }

    public function orders(AccountOrderRequest $request): Response
    {
        $userId = $request->user()->id;
        $resolvedStatus = $request->resolvedStatus();
        $search = $request->resolvedSearch();

        $baseQuery = SellerOrder::query()
            ->where('user_id', $userId)
            ->forStatus($resolvedStatus)
            ->search($search);

        $orders = (clone $baseQuery)
            ->latest()
            ->with([
                'seller',
                'items.seller',
                'items.product',
                'items.variant.product',
                'items.variant.attributeValues.productAttribute',
            ])
            ->paginate(10)
            ->withQueryString();

        $ordersPayload = SellerOrderResource::collection($orders)
            ->response($request)
            ->getData(true);

        $tabCounts = SellerOrder::query()
            ->where('user_id', $userId)
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        return Inertia::render('Account/Orders', [
            'orders' => $ordersPayload,
            'tabCounts' => $tabCounts,
            'activeStatus' => $resolvedStatus,
            'search' => $search,
        ]);
    }

    public function orderDetails(Request $request, SellerOrder $order): Response
    {
        $user = $request->user();

        if (! $user || $order->user_id !== $user->id) {
            abort(403);
        }

        $order->load([
            'seller',
            'items.seller',
            'items.product',
            'items.variant.product',
            'items.variant.attributeValues.productAttribute',
            'statusHistories',
            'paymentAllocations.payment',
            'checkout',
        ]);

        $orderPayload = $this->buildOrderPayload($request, $order);

        return Inertia::render('Account/OrderDetails', [
            'orderCode' => $order->seller_order_number,
            'order' => $orderPayload,
            'tracking' => (new OrderTrackingResource($order))->toArray($request),
        ]);
    }

    public function orderReview(Request $request, SellerOrder $order): Response
    {
        $user = $request->user();

        if (! $user || $order->user_id !== $user->id) {
            abort(403);
        }

        $order->load([
            'seller',
            'items.seller',
            'items.product',
            'items.variant.product',
            'items.variant.attributeValues.productAttribute',
            'statusHistories',
            'paymentAllocations.payment',
            'checkout',
        ]);

        return Inertia::render('Account/OrderReview', [
            'orderCode' => $order->seller_order_number,
            'order' => $this->buildOrderPayload($request, $order),
        ]);
    }

    public function markOrderReceived(AccountOrderRequest $request, SellerOrder $order): RedirectResponse
    {
        if ($order->user_id !== $request->user()->id) {
            abort(403);
        }

        if (! $order->is_received) {
            $order->forceFill(['is_received' => true])->save();
        }

        $referer = $request->headers->get('referer');

        if ($referer) {
            return Redirect::to($referer);
        }

        $status = $request->resolvedStatus();
        $page = $request->resolvedPage();
        $search = $request->resolvedSearch();

        $params = [
            'status' => $status,
            'page' => $page,
        ];

        if ($search !== '') {
            $params['search'] = $search;
        }

        return Redirect::route('account.orders', $params);
    }

    public function notifications(Request $request): Response|JsonResponse
    {
        $response = $this->buildNotificationResponse($request);

        if ($request->wantsJson()) {
            return response()->json($response);
        }

        return Inertia::render('Account/Notifications', [
            'notifications' => $response,
        ]);
    }

    public function markNotificationAsRead(Request $request, Notification $notification): HttpResponse
    {
        if ($notification->user_id !== $request->user()->id) {
            abort(403);
        }

        if (! $notification->is_read) {
            $notification->forceFill(['is_read' => true])->save();
        }

        return response()->noContent();
    }

    public function markAllNotificationsAsRead(Request $request): HttpResponse
    {
        Notification::query()
            ->where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->noContent();
    }

    public function addresses(Request $request, CambodiaLocationService $locations): Response
    {
        $addresses = AddressResource::collection(
            UserAddress::query()
                ->where('user_id', $request->user()->id)
                ->orderByDesc('is_default')
                ->orderByDesc('created_at')
                ->get()
        );

        return Inertia::render('Account/Addresses', [
            'addresses' => $addresses,
            'provinceOptions' => $locations->getProvinces()
                ->map(static function ($province) {
                    return [
                        'id' => $province->id,
                        'province_code' => $province->province_code,
                        'province_en' => $province->province_en,
                        'province_kh' => $province->province_kh,
                    ];
                })
                ->filter(fn ($province) => $province['province_code'] && $province['province_en'])
                ->values(),
        ]);
    }

    public function payments(): Response
    {
        return Inertia::render('Account/Payments');
    }

    public function settings(): Response
    {
        return Inertia::render('Account/Settings');
    }

    public function updateSettings(ProfileUpdateRequest $request): RedirectResponse
    {
        $user = $request->user();
        $user->fill($request->validated());

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }

        $user->save();

        return Redirect::route('account.settings');
    }

    /**
     * @return array<string, mixed>
     */
    private function buildOrderPayload(Request $request, SellerOrder $order): array
    {
        $orderPayload = (new SellerOrderResource($order))->toArray($request);
        $meta = $order->meta ?? [];
        $paymentPayload = $meta['payment'] ?? [];
        $latestPayment = $order->paymentAllocations
            ->sortByDesc('id')
            ->first()
            ?->payment;

        if ($latestPayment) {
            $paymentPayload['status'] ??= $latestPayment->status;
            $paymentPayload['method'] ??= $latestPayment->method;
        }

        if ($order->checkout?->payment_status && ! ($paymentPayload['status'] ?? null)) {
            $paymentPayload['status'] = $order->checkout->payment_status;
        }

        $orderPayload['payment'] = $paymentPayload ?: null;
        $orderPayload['shipping'] = $meta['shipping'] ?? null;
        $orderPayload['shipping_address'] = $meta['shipping_address'] ?? null;

        return $orderPayload;
    }

    private function buildNotificationResponse(Request $request): array
    {
        $notificationsQuery = Notification::query()
            ->where('user_id', $request->user()->id);

        $notifications = (clone $notificationsQuery)
            ->with('template')
            ->latest('created_at')
            ->paginate(20)
            ->withQueryString();

        $response = NotificationResource::collection($notifications)
            ->response($request)
            ->getData(true);

        $response['tab_counts'] = [
            'all' => (clone $notificationsQuery)->count(),
            'order' => (clone $notificationsQuery)->where('type', 'order')->count(),
        ];

        return $response;
    }
}
