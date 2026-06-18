<?php

namespace App\Services\Orders;

use App\Constants\CheckoutPaymentStatus;
use App\Constants\CheckoutStatus;
use App\Models\Checkout;
use App\Models\Payment;
use App\Models\PaymentAllocation;
use App\Services\ExchangeService;
use App\Services\Payment\Adapters\ViettelEmoneyPaymentAdapter;
use App\Services\Payment\PaymentGateway;
use App\Support\MoneyFormatter;
use Exception;
use Illuminate\Http\Exceptions\HttpResponseException;
use App\Models\SellerOrder;
use App\Models\Shipment;
use App\Constants\ConstantSystem;
use App\Services\Shipping\ShippingService;
use App\Constants\ShippingServiceType;
use App\Services\Shipping\ViettelPostAdapter;

class OrderPaymentService
{
    public function __construct(
        private ShippingService $shippingService
    ) {
    }

    public function create(Checkout $checkout, array $paymentPayload): array
    {
        $method = $paymentPayload['method'] ?? config('payment.default', 'cod');
        $supportedMethods = config('payment.supported', []);
        $baseCurrency = config('currency.base', 'USD');

        if (!in_array($method, $supportedMethods, true)) {
            throw new Exception("Unsupported payment method [{$method}]");
        }

        $amount = (int) ($paymentPayload['amount'] ?? $checkout->total);
        $checkout->loadMissing('sellerOrders');
        $provider = $checkout->meta['shipping']['provider'];

        if ($method === 'cod') {
            $amount = (int) $checkout->total;
            $checkout->forceFill([
                'status' => CheckoutStatus::PLACED,
                'payment_status' => CheckoutPaymentStatus::PENDING->value,
            ])->save();

            $transaction = $this->storeTransaction($checkout, $provider, $method, [
                'transaction_id' => 'cod-' . now()->timestamp,
                'status' => 'cod',
            ], [
                ...$paymentPayload,
                'amount' => $amount,
                'provider' => 'cod',
            ], 'cod_pending');

            return [
                'status' => 'success',
                'checkout_status' => 'placed',
                'checkout_id' => $checkout->id,
                'transaction_id' => $transaction->transaction_id,
                'transaction_status' => 'cod_pending',
                'payment' => [
                    'transaction_id' => $transaction->transaction_id,
                    'method' => 'cod',
                    'amount' => $amount,
                ],
            ];
        }

        $providerKey = $this->resolveProviderKey($method);
        $provider = $this->resolveProvider($providerKey);
        $gateway = new PaymentGateway($provider, $providerKey);

        $gatewayPayload = [
            ...$paymentPayload,
            'amount' => $amount,
            'checkout_id' => $checkout->id,
            'currency' => $baseCurrency,
        ];

        if ($method === 'khqr') {
            // $paymentCurrency = 'KHR';
            // $paymentAmount = (int) round($this->convertAmount($amount, $paymentCurrency));

            // $gatewayPayload['amount'] = $paymentAmount;
            // $gatewayPayload['currency'] = $paymentCurrency;
        }

        $response = $gateway->create($method, $gatewayPayload);

        $transaction = $this->storeTransaction($checkout, $providerKey, $method, $response, $paymentPayload);

        if ($method === 'khqr') {
            $paymentCurrency = 'USD';
            $paymentAmount = $gatewayPayload['amount'];
            $paymentAmountFormatted = $this->formatPaymentAmount($paymentAmount, $paymentCurrency);

            return [
                'status' => 'qr',
                'checkout_id' => $checkout->id,
                'payment' => [
                    'transaction_id' => $transaction->transaction_id,
                    'method' => 'khqr',
                    'qr_data' => $response['qr_data'] ?? null,
                    'expire_at' => $response['expire_at'] ?? null,
                    'base_currency' => config('currency.base', 'USD'),
                    'base_amount' => $amount,
                    'payment_currency' => $paymentCurrency,
                    'payment_amount' => $paymentAmount,
                    'payment_amount_formatted' => $paymentAmountFormatted,
                ],
            ];
        }

        return [
            'status' => 'redirect',
            'checkout_id' => $checkout->id,
            'payment' => [
                'transaction_id' => $transaction->transaction_id,
                'method' => 'emoney',
                'redirect_url' => $response['redirect_url'] ?? null,
            ],
        ];
    }

    public function cancelOrder(array $payload): array
    {
        $orderId = $payload['id'] ?? null;
        if ($orderId == null) {
            throw new HttpResponseException(
                response()->json([
                    'message' => 'orderId is not found',
                ], 500)
            );
        }

        $shipment = Shipment::where('seller_order_id', $orderId)
            ->first();

        if ($shipment == null) {
            throw new HttpResponseException(
                response()->json([
                    'message' => 'Shipment is not found',
                ], 500)
            );
        }

        $orderCode = $shipment->tracking_code;
        $providerKey = $shipment->provider;
        if ($providerKey == ShippingServiceType::VIETTEL_POST->value) {
            $provider = new ViettelPostAdapter();
            $this->shippingService->setProvider($provider, $providerKey);

            $service = $this->shippingService->cancelOrder($orderCode);
            return ['status' => $service];
        }
        return ['status' => false];
    }

    private function resolveProviderKey(string $method): string
    {
        $providerKey = config("payment.{$method}.provider");

        if (!$providerKey) {
            throw new Exception("No provider configured for payment method [{$method}]");
        }

        return $providerKey;
    }

    private function resolveProvider(string $providerKey)
    {
        $config = config('payment.providers.' . $providerKey, []);

        return match ($providerKey) {
            'viettel_emoney' => new ViettelEmoneyPaymentAdapter(
                $config['api_url'] ?? null,
                $config['public_key'] ?? null,
                $config['secret_key'] ?? null
            ),
            default => throw new Exception("Unknown payment provider [{$providerKey}]"),
        };
    }

    private function storeTransaction(
        Checkout $checkout,
        string $provider,
        string $method,
        array $response,
        array $request,
        ?string $status = null
    ): Payment {
        $payment = Payment::query()->create([
            'provider' => $provider,
            'method' => $method,
            'transaction_id' => $response['transaction_id'] ?? uniqid('txn_', true),
            'checkout_id' => $checkout->id,
            'amount' => (int) ($request['amount'] ?? $checkout->total),
            'status' => $status ?? ($response['status'] ?? 'pending'),
            'raw_request' => $request,
            'raw_response' => $response,
        ]);

        foreach ($checkout->sellerOrders as $sellerOrder) {
            PaymentAllocation::query()->create([
                'payment_id' => $payment->id,
                'seller_order_id' => $sellerOrder->id,
                'amount' => $sellerOrder->total,
            ]);
        }

        return $payment;
    }

    private function convertAmount(int|float $amount, string $targetCurrency): float
    {
        $converter = new ExchangeService;

        return $converter->convert(
            $amount,
            strtoupper(config('currency.base', 'USD')),
            strtoupper($targetCurrency)
        );
    }

    private function formatPaymentAmount(int|float $amount, string $currency): string
    {
        $currency = strtoupper($currency);

        return MoneyFormatter::formatCurrency($amount, $currency, $currency);
    }
}
