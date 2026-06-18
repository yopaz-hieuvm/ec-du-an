<?php

namespace App\Http\Resources;

use App\Models\Checkout;
use App\Models\SellerOrder;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Checkout
 */
class CheckoutStatusResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $currency = app()->bound(\App\Support\CurrencyContext::class)
            ? app(\App\Support\CurrencyContext::class)->displayCurrency
            : strtoupper(config('currency.default', config('currency.base', 'USD')));
        $payment = $this->payments->sortByDesc('created_at')->first();
        $primaryOrder = $this->sellerOrders->first();

        return [
            'checkout_number' => $this->checkout_number,
            'status' => $this->status,
            'payment_status' => $this->payment_status,
            'currency' => $currency,
            'customer' => [
                'name' => $primaryOrder?->customer_name ?? $this->user?->name,
                'phone' => $primaryOrder?->customer_phone,
                'email' => $primaryOrder?->customer_email ?? $this->user?->email,
            ],
            'shipping_address' => $this->formatShippingAddress($primaryOrder),
            'payment' => [
                'method' => $payment?->method,
                'status' => $payment?->status,
            ],
            'pricing' => [
                'subtotal' => (int) $this->subtotal,
                'subtotal_display' => MoneyFormatter::formatCurrency((int) $this->subtotal, $currency),
                // 'tax_total' => (int) $this->tax_total,
                // 'tax_total_display' => MoneyFormatter::formatCurrency((int) $this->tax_total),
                'discount_total' => (int) $this->discount_total,
                'discount_total_display' => MoneyFormatter::formatCurrency((int) $this->discount_total, $currency),
                'shipping_total' => (int) $this->shipping_total,
                'shipping_total_display' => MoneyFormatter::formatCurrency((int) $this->shipping_total, $currency),
                'total' => (int) $this->total,
                'total_display' => MoneyFormatter::formatCurrency((int) $this->total, $currency),
            ],
            'seller_orders' => SellerOrderResource::collection(
                $this->sellerOrders->loadMissing(
                    'items.seller',
                    'items.product',
                    'items.variant.product',
                    'items.variant.attributeValues.productAttribute',
                    'seller'
                )
            ),
        ];
    }

    private function formatShippingAddress(?SellerOrder $primaryOrder): ?string
    {
        $checkoutAddress = $this->address;
        if ($checkoutAddress) {
            $parts = array_filter([
                $checkoutAddress->address_line,
                $checkoutAddress->commune_name,
                $checkoutAddress->district_name,
                $checkoutAddress->province_name,
                $checkoutAddress->country == 'KH' ? 'Cambodia' : $checkoutAddress->country,
            ]);

            return implode(', ', $parts);
        }

        $address = $primaryOrder?->shipping_address ?? null;
        if (is_array($address)) {
            return implode(', ', array_filter($address));
        }

        return is_string($address) ? $address : null;
    }
}
