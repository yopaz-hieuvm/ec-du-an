<?php

namespace App\Services\Payment\Methods;

use App\Models\Checkout;
use App\Models\Payment;
use App\Models\SellerOrder;
use App\Services\ExchangeService;
use App\Services\Payment\KHQRPayloadDecoder;
use App\Services\Payment\PaymentMethodInterface;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class KHQRPaymentMethod implements PaymentMethodInterface
{
    private const GENERATE_KHQR_PATH = '/QRPAYMENT/partner-service/qr-payment/gen-khqr';

    private const CHECK_TRANS_STATUS_PATH = '/eMoneyTest/partner-service/qr-payment/check-trans-status';

    public function __construct(
        private readonly ?string $apiUrl = null,
        private readonly ?string $publicKey = null,
        private readonly ?string $secretKey = null,
        private readonly ?ExchangeService $exchangeService = null,
    ) {}

    public function createPayment(array $payload): array
    {
        $baseEndpoint = config('payment.khqr.endpoint') ?: $this->apiUrl;
        $endpoint = rtrim((string) ($baseEndpoint ?? ''), '/').self::GENERATE_KHQR_PATH;

        // Provider constraint: refId max length is 25.
        // Use checkout_id as the canonical reference (deterministic & debuggable).
        // Format: KHQR-{checkout_id}
        if (! isset($payload['checkout_id'])) {
            throw new \InvalidArgumentException('checkout_id is required for KHQR payment');
        }

        // Use checkout_id directly as refId (provider max length: 25)
        $transactionId = 'DEV'.(string) $payload['checkout_id'];

        // Absolute safety: enforce max length
        if (strlen($transactionId) > 25) {
            $transactionId = substr($transactionId, 0, 25);
        }

        // Cần convert số tiền sang tiền đô trước khi gửi cổng thanh toán.
        $amount = (float) ($payload['amount'] ? $payload['amount'] / 100 : 0);

        $requestBody = [
            // NOTE: System stores money in cents to avoid floating-point issues.
            // Viettel eMoney KHQR API expects amount in major units.
            // Keep decimal values (e.g. 4.99 USD) – do NOT cast to int.
            'amount' => $amount,
            'currency' => 'USD',
            'refId' => $transactionId,
            'callbackUrl' => 'http://45.119.133.139/api/payments/callback/khqr',
            // route('payments.callback.khqr'),
        ];

        $token = config('payment.khqr.token');

        Log::info('KHQR payload', $payload);
        Log::info('KHQR endpoint', ['endpoint' => $endpoint]);
        Log::info('KHQR token', ['token' => $token]);
        Log::info('KHQR request body', $requestBody);

        $response = Http::withHeaders([
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
            'Authorization' => $token ? 'epa '.$token : null,
            'e-language' => 'en',
        ])->post($endpoint, $requestBody);

        $data = $response->json();

        if (is_array($data) && array_key_exists('qrImage', $data)) {
            unset($data['qrImage']);
        }

        return [
            'method' => 'khqr',
            'transaction_id' => $transactionId,
            'status' => $data['status'] ?? null,
            'code' => $data['code'] ?? null,
            'message' => $data['message'] ?? ($response->successful() ? 'Success' : 'Failed'),
            'qr_data' => $data['qrCode'] ?? null,
            'create_time' => $data['createTime'] ?? null,
            'expire_at' => isset($data['expiredTime'])
                ? now()->addSeconds((int) $data['expiredTime'])->toIso8601String()
                : null,
        ];
    }

    public function verifyCallback(array $data): array
    {
        $payload = $this->decodeCallbackPayload($data);
        $refId = $payload['refId'] ?? $this->getRefId($data);

        if (! $refId) {
            Log::warning('KHQR callback missing refId', [
                'data' => $data,
            ]);

            return [
                'transaction_id' => null,
                'status' => 'failed',
                'message' => 'Missing refId.',
                'raw_response' => $payload ?? $data,
            ];
        }

        Log::info('KHQR callback received', [
            'refId' => $refId,
            'decoded_payload' => $payload,
            'provider_response' => $payload ?? $data,
        ]);

        $status = $this->mapPaymentStatus($payload ?? $data);

        if ($status) {
            $this->updateCheckOutByRefId($refId, $status, $payload ?? $data);
        }

        return [
            'transaction_id' => $refId,
            'status' => $status ?? 'pending',
            'message' => $status ? 'Callback verified.' : 'Callback received.',
            'raw_response' => $payload ?? $data,
        ];
    }

    private function updateCheckOutByRefId(string $refId, string $status, array $rawResponse = []): void
    {
        $payment = Payment::query()
            ->where('transaction_id', $refId)
            ->with('checkout.sellerOrders')
            ->first();

        if ($payment) {
            $previousCheckoutStatus = $payment->checkout?->payment_status;

            $payment->update([
                'status' => $status,
                'raw_response' => $rawResponse ?: $payment->raw_response,
            ]);

            if ($payment->checkout) {
                $payment->checkout->update([
                    'payment_status' => $status,
                ]);

                $updatedSellerOrders = 0;
                if ($status === 'paid') {
                    $updatedSellerOrders = $payment->checkout->sellerOrders()
                        ->where('status', SellerOrder::STATUS_WAITING_PAYMENT)
                        ->update(['status' => SellerOrder::STATUS_WAITING_CONFIRMATION]);
                }

                Log::info('KHQR payment update', [
                    'refId' => $refId,
                    'payment_id' => $payment->id,
                    'checkout_id' => $payment->checkout->id,
                    'status' => $status,
                    'orders_updated' => $updatedSellerOrders,
                ]);
            }

            return;
        }

        $checkoutId = $this->extractCheckoutId($refId);

        if (! $checkoutId) {
            Log::warning('KHQR callback missing matching payment', [
                'refId' => $refId,
            ]);

            return;
        }

        $checkout = Checkout::query()->find($checkoutId);

        if (! $checkout) {
            Log::warning('KHQR callback missing checkout', [
                'refId' => $refId,
                'checkout_id' => $checkoutId,
            ]);

            return;
        }

        $previousCheckoutStatus = $checkout->payment_status;
        $checkout->update([
            'payment_status' => $status,
        ]);

        $updatedSellerOrders = 0;
        if ($status === 'paid') {
            $updatedSellerOrders = $checkout->sellerOrders()
                ->where('status', SellerOrder::STATUS_WAITING_PAYMENT)
                ->update(['status' => SellerOrder::STATUS_WAITING_CONFIRMATION]);
        }

        Log::info('KHQR checkout updated by refId fallback', [
            'refId' => $refId,
            'checkout_id' => $checkoutId,
            'status' => $status,
            'previous_checkout_status' => $previousCheckoutStatus,
            'updated_seller_orders' => $updatedSellerOrders,
        ]);
    }

    private function getRefId(array $data): ?string
    {
        $payload = $this->decodeCallbackPayload($data);

        return $payload['refId'] ?? null;
    }

    private function decodeCallbackPayload(array $data): ?array
    {
        $payload = $data['infoPaymentDecrypt'] ?? null;

        if (! $payload || ! $this->secretKey) {
            Log::error('Payload or secret key is Not Availble', [
                'payload' => $payload,
                'secretKey' => $this->secretKey,
            ]);

            abort(403, 'Payload or secret key is Not Availble');
        }

        try {
            $decoder = new KHQRPayloadDecoder;
            $decrypted = $decoder->decrypt(
                (string) $payload,
                $this->secretKey,
                $this->isKeyFilePath($this->secretKey)
            );
            $decoded = $this->decodeBase64Payload($decrypted);
            $decodedPayload = json_decode($decoded, true);

            if (! is_array($decodedPayload)) {
                return null;
            }

            return $decodedPayload;
        } catch (\Throwable $exception) {
            Log::warning('KHQR payload decode failed', [
                'error' => $exception->getMessage(),
            ]);
        }

        return null;
    }

    public function decodeBase64Payload($payload)
    {
        $decoded = base64_decode($payload, true);

        return $decoded === false ? $payload : $decoded;
    }

    private function isKeyFilePath(string $key): bool
    {
        if (str_contains($key, '-----BEGIN')) {
            return false;
        }

        return is_file($key);
    }

    public function queryStatus(string $transactionId): array
    {
        $baseEndpoint = config('payment.khqr.endpoint') ?: $this->apiUrl;
        $endpoint = rtrim((string) ($baseEndpoint ?? ''), '/').self::CHECK_TRANS_STATUS_PATH;

        $token = config('payment.khqr.token');
        $requestBody = [
            'refId' => $transactionId,
        ];

        // Log::info('KHQR status endpoint', ['endpoint' => $endpoint]);
        // Log::info('KHQR status request body', $requestBody);

        $response = Http::withHeaders([
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
            'Authorization' => $token ? 'epa '.$token : null,
            'e-language' => 'en',
        ])->post($endpoint, $requestBody);

        $data = $response->json();

        return [
            'transaction_id' => $transactionId,
            'status' => $data['status'] ?? null,
            'code' => $data['code'] ?? null,
            'message' => $data['message'] ?? ($response->successful() ? 'Success' : 'Failed'),
            'provider_response' => $data,
        ];
    }

    private function mapPaymentStatus(array $response): ?string
    {
        $rawStatus = $response['status'] ?? null;

        if ($rawStatus !== null) {
            if (is_numeric($rawStatus) && (int) $rawStatus === 0) {
                return 'paid';
            }

            $normalized = strtolower(trim((string) $rawStatus));

            if (in_array($normalized, ['success', 'paid', 'completed'], true)) {
                return 'paid';
            }

            if (in_array($normalized, ['pending', 'processing'], true)) {
                return 'pending';
            }

            if (in_array($normalized, ['failed', 'error', 'cancelled'], true)) {
                return 'failed';
            }

            return $normalized ?: null;
        }

        $errorCode = $response['errorCode'] ?? null;
        if ($errorCode !== null) {
            $normalized = strtolower(trim((string) $errorCode));

            if (in_array($normalized, ['msg_success', 'success', '00', '0'], true)) {
                return 'paid';
            }
        }

        $code = $response['code'] ?? null;
        if ($code !== null) {
            $normalized = strtolower(trim((string) $code));

            if (in_array($normalized, ['00', '0', 'success'], true)) {
                return 'paid';
            }
        }

        return null;
    }

    private function extractCheckoutId(string $refId): ?int
    {
        $normalized = trim($refId);

        if (str_starts_with($normalized, 'DEV')) {
            $normalized = substr($normalized, 3);
        }

        if ($normalized !== '' && ctype_digit($normalized)) {
            return (int) $normalized;
        }

        return null;
    }
}
