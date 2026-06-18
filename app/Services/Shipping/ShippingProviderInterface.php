<?php

namespace App\Services\Shipping;

interface ShippingProviderInterface
{
    public function calcFee(array $payload): array;
    public function createOrder(array $payload): array;
    public function cancelOrder(string $orderCode): bool;
    public function cancelOrderPartner(string $orderCode): void;
    public function tracking(string $orderCode): array;
    public function updateStatusOrder(array $payload): array;
    public function getPrintLink(string $orderCode): string;
}
