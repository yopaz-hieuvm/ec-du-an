<?php

namespace App\Services\Payment;

interface PaymentMethodInterface
{
    public function createPayment(array $payload): array;

    public function verifyCallback(array $data): array;

    public function queryStatus(string $transactionId): array;
}
