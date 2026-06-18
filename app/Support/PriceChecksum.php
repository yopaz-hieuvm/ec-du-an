<?php

namespace App\Support;

class PriceChecksum
{
    public static function hash(
        int $itemsSubtotal,
        int $shippingFee,
        int $discountTotal,
        int $grandTotal,
        ?string $currency = null
    ): string {
        $normalizedCurrency = strtoupper($currency ?: config('currency.base', 'USD'));
        $secret = config('app.key', '') ?? '';

        $payload = implode('|', [
            $itemsSubtotal,
            $shippingFee,
            $discountTotal,
            $grandTotal,
            $normalizedCurrency,
        ]);

        return hash_hmac('sha256', $payload, $secret);
    }
}
