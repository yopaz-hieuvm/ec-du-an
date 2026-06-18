<?php

namespace App\Services\Payment\Methods;

use App\Services\Payment\PaymentMethodInterface;

class WebOnlinePaymentMethod implements PaymentMethodInterface
{
    public function __construct(
        private readonly ?string $apiUrl = null,
        private readonly ?string $publicKey = null,
        private readonly ?string $secretKey = null,
        private readonly string $methodCode = 'emoney',
    ) {}

    public function createPayment(array $payload): array
    {
        // TODO: call Viettel Emoney API to create redirect URL using $payload, $this->apiUrl, $this->publicKey, $this->secretKey

        return [
            'method' => $this->methodCode,
            'transaction_id' => 'VT-web-'.time(),
            'redirect_url' => 'https://emoney.viettel.com.kh/pay/redirect',
        ];
    }

    public function verifyCallback(array $data): array
    {
        // TODO: handle callback verification for Web Online payment

        return [
            'transaction_id' => $data['transaction_id'] ?? null,
            'status' => 'success',
            'message' => 'Callback verified (placeholder).',
        ];
    }

    public function queryStatus(string $transactionId): array
    {
        // TODO: call API to check Web Online payment status for $transactionId

        return [
            'transaction_id' => $transactionId,
            'status' => 'pending',
        ];
    }
}
