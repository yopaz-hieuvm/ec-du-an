<?php

namespace App\Services\Payment;

class PaymentGateway
{
    private PaymentProviderInterface $provider;

    private string $providerKey;

    public function __construct(PaymentProviderInterface $provider, string $providerKey = 'viettel_emoney')
    {
        $this->provider = $provider;
        $this->providerKey = $providerKey;
    }

    public function setProvider(PaymentProviderInterface $provider, ?string $providerKey = null): void
    {
        $this->provider = $provider;
        $this->providerKey = $providerKey ?? $this->providerKey;
    }

    public function getProviderKey(): string
    {
        return $this->providerKey;
    }

    public function create(string $method, array $payload): array
    {
        return $this->provider->method($method)->createPayment($payload);
    }

    public function callback(string $method, array $data): array
    {
        return $this->provider->method($method)->verifyCallback($data);
    }

    public function query(string $method, string $transactionId): array
    {
        return $this->provider->method($method)->queryStatus($transactionId);
    }
}
