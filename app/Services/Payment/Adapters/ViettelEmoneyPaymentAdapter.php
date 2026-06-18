<?php

namespace App\Services\Payment\Adapters;

use App\Services\Payment\Methods\KHQRPaymentMethod;
use App\Services\Payment\Methods\WebOnlinePaymentMethod;
use App\Services\Payment\PaymentMethodInterface;
use App\Services\Payment\PaymentProviderInterface;
use Exception;

class ViettelEmoneyPaymentAdapter implements PaymentProviderInterface
{
    public function __construct(
        private readonly ?string $apiUrl = null,
        private readonly ?string $publicKey = null,
        private readonly ?string $secretKey = null,
    ) {}

    public function method(string $code): PaymentMethodInterface
    {
        return match ($code) {
            'khqr' => new KHQRPaymentMethod($this->apiUrl, $this->publicKey, $this->secretKey),
            'emoney', 'web' => new WebOnlinePaymentMethod($this->apiUrl, $this->publicKey, $this->secretKey),
            default => throw new Exception("Unsupported Viettel Emoney payment method [{$code}]"),
        };
    }
}
