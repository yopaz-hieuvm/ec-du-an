<?php

namespace App\Http\Controllers;

use App\Http\Requests\PlaceOrderRequest;
use App\Http\Resources\SellerOrderResource;
use App\Models\SellerOrder;
use App\Models\User;
use App\Services\Orders\CartService as OrderCartService;
use App\Services\Orders\CheckoutService;
use App\Services\Orders\OrderPaymentService;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use InvalidArgumentException;
use App\Constants\ShippingServiceType;
use App\Services\Shipping\ViettelPostAdapter;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(
        private CheckoutService $checkoutService,
        private OrderPaymentService $paymentService,
        private OrderCartService $orderCartService
    ) {
    }

    public function placeOrder(PlaceOrderRequest $request): JsonResponse
    {
        $payload = $request->validated();

        try {
            $preview = $this->checkoutService->preview($payload);
        } catch (InvalidArgumentException $exception) {
            throw new HttpResponseException(
                response()->json([
                    'message' => $exception->getMessage(),
                ], 422)
            );
        }
        $backendSummary = $preview['summary'] ?? [];
        $paymentMethod = $payload['payment']['method'] ?? 'cod';
        $payload['payment']['method'] = $paymentMethod;
        $baseCurrency = config('currency.base', 'USD');
        $backendChecksum = $this->checkoutService->buildPriceChecksum($backendSummary, $baseCurrency);
        $frontendChecksum = (string) ($payload['price_checksum'] ?? '');

        if ($frontendChecksum === '' || !hash_equals($backendChecksum, $frontendChecksum)) {
            throw new HttpResponseException(
                response()->json([
                    'code' => 'PRICE_CHANGED',
                    'message' => 'Order changed. Please refresh the page.',
                    'data' => $preview,
                ], 409)
            );
        }

        $payload['payment'] = [
            ...$payload['payment'],
            'provider' => $this->resolvePaymentProvider($paymentMethod),
            'amount' => (int) ($backendSummary['grand_total'] ?? 0),
            'shipping_fee' => (int) $backendSummary['shipping_fee'] ?? 0,
            'currency' => $baseCurrency,
        ];
        unset($payload['price_checksum']);

        $accountCreationResult = $this->maybeCreateAccount($request, $payload);
        if ($accountCreationResult['user']) {
            $payload['customer']['type'] = 'user';
            $payload['user_id'] = $accountCreationResult['user']->getKey();
            unset($payload['customer']['register_password'], $payload['customer']['register_password_confirmation']);
        }

        $checkout = $this->checkoutService->createCheckout($payload, $preview);

        $checkout->load('sellerOrders');
        $paymentResult = $this->paymentService->create($checkout, $payload['payment']);
        $orderNumbers = $checkout->sellerOrders->pluck('seller_order_number')->all();
        $paymentResult['order_numbers'] = $orderNumbers;
        $paymentResult['checkout_number'] = $checkout->checkout_number;
        $paymentResult['account_created'] = (bool) $accountCreationResult['user'];

        if (($paymentResult['status'] ?? null) === 'success') {
            $cartItemIds = $payload['cart_item_ids'] ?? [];
            if (!empty($cartItemIds)) {
                $this->orderCartService->removeItemsById($cartItemIds);
            } else {
                $variantIds = collect($payload['items'])->pluck('variant_id')->all();
                $this->orderCartService->removeItemsByVariant($checkout->user_id, $variantIds);
            }
        }

        $paymentResult['next_action'] = $this->resolveNextAction($paymentResult);

        return response()->json($paymentResult, 201);
    }

    /**
     * Preview pricing for a payload without creating records.
     */
    public function preview(PlaceOrderRequest $request): JsonResponse
    {
        $payload = $request->validated();
        unset($payload['price_checksum']);

        try {
            $preview = $this->checkoutService->preview($payload);
        } catch (InvalidArgumentException $exception) {
            throw new HttpResponseException(
                response()->json([
                    'message' => $exception->getMessage(),
                ], 422)
            );
        }

        $summary = $preview['summary'] ?? [];
        $baseCurrency = config('currency.base', 'USD');
        $priceChecksum = $this->checkoutService->buildPriceChecksum($summary, $baseCurrency);

        return response()->json([
            'summary' => $summary,
            'summary_display' => $preview['summary_display'] ?? [],
            'shipping' => $preview['shipping'] ?? [],
            'price_checksum' => $priceChecksum,
        ]);
    }

    public function show(SellerOrder $sellerOrder): JsonResponse
    {
        $sellerOrder->loadMissing('items.seller');

        return (new SellerOrderResource($sellerOrder))->response();
    }
    public function cancelOrder(Request $request): JsonResponse
    {
        $id = $request->route('id');
        $service = $this->paymentService->cancelOrder(['id' => $id]);
        return response()->json($service);
    }

    private function resolvePaymentProvider(string $method): string
    {
        return match ($method) {
            'emoney', 'khqr' => 'viettel_emoney',
            default => 'cod',
        };
    }

    private function resolveNextAction(array $paymentResult): array
    {
        $checkoutNumber = $paymentResult['checkout_number'] ?? null;
        $status = $paymentResult['status'] ?? null;
        $payment = $paymentResult['payment'] ?? [];
        $redirectUrl = $payment['redirect_url'] ?? $paymentResult['redirect_url'] ?? null;

        return match ($status) {
            'success' => [
                'type' => 'inertia',
                'route' => 'checkout.status',
                'params' => ['checkout' => $checkoutNumber],
            ],
            'qr' => [
                'type' => 'qr',
                'qr_data' => $payment['qr_data'] ?? null,
                'expire_at' => $payment['expire_at'] ?? null,
                'currency' => $payment['payment_currency'] ?? null,
                'amount' => $payment['payment_amount'] ?? null,
                'amount_formatted' => $payment['payment_amount_formatted'] ?? null,
            ],
            'redirect' => [
                'type' => 'external_redirect',
                'url' => $redirectUrl,
            ],
            default => ['type' => 'none'],
        };
    }

    private function maybeCreateAccount(PlaceOrderRequest $request, array $payload): array
    {
        $customer = $payload['customer'] ?? [];
        $registerAccount = filter_var($customer['register_account'] ?? false, FILTER_VALIDATE_BOOLEAN);

        if (!$registerAccount) {
            return ['user' => null];
        }

        $email = $customer['email'] ?? null;

        if ($email && User::query()->where('email', $email)->exists()) {
            $message = __('auth.email_exists');

            throw new HttpResponseException(
                response()->json([
                    'message' => $message,
                    'errors' => [
                        'customer.email' => [$message],
                    ],
                ], 422)
            );
        }

        $user = User::query()->create([
            'name' => $customer['name'] ?? '',
            'email' => $email,
            'phone' => $customer['phone'] ?? null,
            'phone_country_code' => $customer['phone_country_code'] ?? null,
            'password' => $customer['register_password'] ?? '',
        ]);

        Auth::login($user);
        $request->session()->regenerate();
        $request->session()->regenerateToken();

        return ['user' => $user];
    }

}
