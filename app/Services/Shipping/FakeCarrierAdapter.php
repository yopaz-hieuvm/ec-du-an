<?php

namespace App\Services\Shipping;

use App\Support\MoneyFormatter;
use Illuminate\Support\Str;

class FakeCarrierAdapter implements ShippingProviderInterface
{
    private const FLAT_FEE = 100; // $1.00 in cents

    private const FREE_SHIPPING_THRESHOLD = 1000 * 100; // $1,000.00 in cents

    public function calcFee(array $payload): array
    {
        $currency = app()->bound(\App\Support\CurrencyContext::class)
            ? app(\App\Support\CurrencyContext::class)->displayCurrency
            : strtoupper(config('currency.default', config('currency.base', 'USD')));
        $orderValue = (int) ($payload['order_total'] ?? $payload['items_total'] ?? 0);
        $fee = $orderValue >= self::FREE_SHIPPING_THRESHOLD ? 0 : self::FLAT_FEE;
        $formattedFee = $fee === 0
            ? __('Free')
            : MoneyFormatter::formatCurrency($fee, $currency);

        return [
            'fee' => $fee,
            'fee_formatted' => $formattedFee,
            'currency' => $currency,
            'is_free' => $fee === 0,
            'free_threshold' => self::FREE_SHIPPING_THRESHOLD,
            'service_name' => 'Fake Carrier Economy',
            'estimated_time' => 'Delivery within 3-5 days',
        ];
    }

    public function createOrder(array $payload): array
    {
        $feeData = $this->calcFee($payload);

        return [
            'trace_codes' => [
                [
                    'trace_code' => now()->timestamp . Str::upper(Str::random(4)),
                    'order_shipment' => [
                        "main_service_name" => "Dịch vụ liên tỉnh",
                        "variant_items" => [
                            [
                                "variant_id" => 863,
                                "quantity" => 1
                            ]
                        ],
                        "warehouse_order" => 1,
                        "seller_id" => 1,
                        "shipping_fee" => 200,
                        "total_price" => 15627,

                    ]
                ]
            ]
        ];
    }

    public function cancelOrder(string $orderCode): bool
    {
        return true;
    }

    public function updateStatusOrder(array $payload): array
    {
        return [];
    }
    public function tracking(string $orderCode): array
    {
        return [
            'order_code' => $orderCode,
            'status' => 'in_transit',
            'history' => [
                ['status' => 'created', 'timestamp' => now()->subDays(1)->toDateTimeString()],
                ['status' => 'in_transit', 'timestamp' => now()->toDateTimeString()],
            ],
        ];
    }

    public function getPrintLink(string $orderCode): string
    {
        return sprintf('https://example.com/shipping/%s/print', $orderCode);
    }
    public function cancelOrderPartner(string $orderCode): void
    {
    }
}
