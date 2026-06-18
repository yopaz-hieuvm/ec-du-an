<?php

namespace App\Services\Payment;

interface PaymentProviderInterface
{
    public function method(string $code): PaymentMethodInterface;
}
