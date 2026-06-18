<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Services\Orders\CartService as OrderCartService;
use App\Services\Payment\PaymentGateway;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class CheckoutPaymentController extends Controller
{
    public function __construct(
        private readonly PaymentGateway $paymentService,
        private readonly OrderCartService $orderCartService
    ) {}

    public function store(Request $request): JsonResponse
    {
        $methods = array_values(array_intersect(['khqr', 'emoney'], config('payment.supported', [])));

        $data = $request->validate([
            'amount' => ['required', 'integer', 'min:1'],
            'checkout_id' => ['nullable', 'integer'],
            'method' => ['required', 'string', 'in:'.implode(',', $methods)],
        ]);

        $method = $data['method'];

        $response = $this->paymentService->create($method, $data);

        Payment::query()->create([
            'provider' => $this->paymentService->getProviderKey(),
            'method' => $method,
            'transaction_id' => $response['transaction_id'] ?? uniqid('txn_', true),
            'checkout_id' => $data['checkout_id'] ?? null,
            'amount' => (int) $data['amount'],
            'status' => $response['status'] ?? 'pending',
            'raw_request' => $data,
            'raw_response' => $response,
        ]);

        return response()->json($response);
    }

    public function callback(Request $request): JsonResponse
    {
        $methods = array_values(array_intersect(['khqr', 'emoney'], config('payment.supported', [])));

        $validated = $request->validate([
            'method' => ['required', 'string', 'in:'.implode(',', $methods)],
        ]);

        $method = $validated['method'];
        $data = $request->all();

        $response = $this->paymentService->callback($method, $data);
        $transactionId = $data['transaction_id'] ?? $response['transaction_id'] ?? null;

        $payment = $transactionId
            ? Payment::query()
                ->where('transaction_id', $transactionId)
                ->with('checkout.sellerOrders.items')
                ->first()
            : null;

        if ($payment) {
            $payment->update([
                'status' => $response['status'] ?? 'success',
                'raw_response' => $response,
            ]);
        }

        $this->maybeClearPaidCartItems($payment, $response);

        return response()->json([
            'message' => 'OK',
            'data' => $response,
        ]);
    }

    public function khqrCallback(Request $request): JsonResponse
    {
        $data = $request->all();
        Log::info('KHQR callback received', [
            'ip' => $request->ip(),
            'endpoint' => $request->fullUrl(),
            'headers' => $request->headers->all(),
            'body' => $data,
        ]);
        $response = $this->paymentService->callback('khqr', $data);
        $transactionId = $data['transaction_id'] ?? $response['transaction_id'] ?? null;

        $payment = $transactionId
            ? Payment::query()
                ->where('transaction_id', $transactionId)
                ->with('checkout.sellerOrders.items')
                ->first()
            : null;

        if ($payment) {
            $payment->update([
                'status' => $response['status'] ?? 'success',
                'raw_response' => $response,
            ]);
        }

        $this->maybeClearPaidCartItems($payment, $response);

        return response()->json([
            'message' => 'OK',
            'data' => $response,
        ]);
    }

    private function maybeClearPaidCartItems(?Payment $payment, array $response): void
    {
        if (! $payment) {
            return;
        }

        $status = $response['status'] ?? $payment->status;

        if (! $this->isPaymentStatusSuccessful($status)) {
            return;
        }

        $checkout = $payment->checkout;

        if (! $checkout || ! $checkout->user_id) {
            return;
        }

        $variantIds = $checkout->sellerOrders
            ->flatMap(function ($sellerOrder) {
                return $sellerOrder->items->pluck('product_variant_id');
            })
            ->filter()
            ->unique()
            ->values()
            ->all();

        if (empty($variantIds)) {
            return;
        }

        $this->orderCartService->removeItemsByVariant($checkout->user_id, $variantIds);
    }

    private function isPaymentStatusSuccessful(?string $status): bool
    {
        if (! $status) {
            return false;
        }

        $normalized = strtolower(trim($status));

        return in_array($normalized, ['success', 'paid', 'completed'], true);
    }
}
