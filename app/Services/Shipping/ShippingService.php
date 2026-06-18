<?php

namespace App\Services\Shipping;

use Illuminate\Support\Facades\DB;
use App\Services\Orders\CheckoutService;

class ShippingService
{
    private ShippingProviderInterface $provider;

    private string $providerKey;

    public function __construct(ShippingProviderInterface $provider, string $providerKey = 'fake')
    {
        $this->provider = $provider;
        $this->providerKey = $providerKey;
    }

    public function setProvider(ShippingProviderInterface $provider, ?string $providerKey = null): void
    {
        $this->provider = $provider;
        $this->providerKey = $providerKey ?? $this->providerKey;
    }

    public function getProviderKey(): string
    {
        return $this->providerKey;
    }

    public function calcFee(array $payload): array
    {
        return $this->provider->calcFee($payload);
    }

    public function createOrder(array $payload): array
    {
        return $this->provider->createOrder($payload);
    }

    public function cancelOrder(string $orderCode): bool
    {
        return $this->provider->cancelOrder($orderCode);
    }

    public function tracking(string $orderCode): array
    {
        return $this->provider->tracking($orderCode);
    }

    public function updateStatusOrder(array $payload): array
    {
        //TODO Once the order is completed, the order details will be updated in the admin web page.
        return $this->provider->updateStatusOrder($payload);
    }
    public function getPrintLink(string $orderCode): string
    {
        return $this->provider->getPrintLink($orderCode);
    }
}
