<?php

namespace App\Http\Resources;

use App\Models\SellerOrder;
use App\Support\ImageUrl;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin SellerOrder
 */
class SellerOrderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $currency = app()->bound(\App\Support\CurrencyContext::class)
            ? app(\App\Support\CurrencyContext::class)->displayCurrency
            : strtoupper(config('currency.default', config('currency.base', 'USD')));
        $rawShippingAddress = $this->meta['shipping_address'] ?? $this->shipping_address;
        $shippingCountry = $this->resolveShippingCountry($rawShippingAddress);
        $shippingAddress = $this->formatShippingAddress($rawShippingAddress ?? $this->shipping_address);

        return [
            'id' => $this->id,
            'sellerOrderNumber' => $this->seller_order_number,
            'status' => $this->status,
            'is_received' => (bool) $this->is_received,
            'is_rated' => (bool) ($this->meta['is_rated'] ?? false),
            'currency' => $currency,
            'subtotal' => (int) $this->subtotal,
            'subtotal_display' => MoneyFormatter::formatCurrency((int) $this->subtotal, $currency),
            'discountTotal' => (int) $this->discount_total,
            'discount_total_display' => MoneyFormatter::formatCurrency((int) $this->discount_total, $currency),
            'shippingTotal' => (int) $this->shipping_total,
            'shipping_total_display' => MoneyFormatter::formatCurrency((int) $this->shipping_total, $currency),
            'total' => (int) $this->total,
            'total_display' => MoneyFormatter::formatCurrency((int) $this->total, $currency),
            'shippingMethod' => $this->shipping_method,
            'shippingAddress' => $shippingAddress,
            'customer' => [
                'name' => $this->customer_name,
                'email' => $this->customer_email,
                'phone' => $this->formatPhoneNumber($this->customer_phone, $shippingCountry),
            ],
            'seller' => $this->seller ? [
                'id' => $this->seller->id,
                'name' => $this->seller->shop_name ?? $this->seller->name,
                'image' => ImageUrl::from($this->seller->image_url, 's3'),
                'image_url' => ImageUrl::from($this->seller->image_url, 's3'),
                'logo_url' => $this->seller->logo_url ?? null,
            ] : null,
            'items' => $this->items->map(function ($item) use ($currency) {
                $variant = $item->relationLoaded('variant') ? $item->variant : null;
                $product = $item->relationLoaded('product') ? $item->product : null;

                if (! $product && $variant?->relationLoaded('product')) {
                    $product = $variant->product;
                }

                $variantAttributes = $this->mapVariantAttributes($variant);
                $variantLabel = $this->formatVariantLabel($variantAttributes, $variant?->name);
                $variantImagePath = $variant?->image_url ?? $item->image_url ?? $product?->image_url;
                $productImagePath = $product?->image_url ?? $item->image_url;
                $finalPrice = (int) ($variant?->final_price ?? $item->price ?? 0);
                $oldPrice = $variant?->old_price !== null ? (int) $variant->old_price : null;

                return [
                    'id' => $item->id,
                    'product_name' => $product?->name ?? $item->name,
                    'variant' => [
                        'id' => $item->product_variant_id,
                        'sku' => $item->sku,
                        'name' => $variant?->name ?? $item->name,
                        'label' => $variantLabel,
                        'attributes' => $variantAttributes,
                        'image' => ImageUrl::from($variantImagePath, 's3', $variantImagePath),
                        'final_price' => $finalPrice,
                        'final_price_display' => MoneyFormatter::formatCurrency($finalPrice, $currency),
                        'old_price' => $oldPrice,
                        'old_price_display' => $oldPrice !== null
                            ? MoneyFormatter::formatCurrency($oldPrice, $currency)
                            : null,
                    ],
                    'product' => [
                        'id' => $item->product_id,
                        'name' => $product?->name ?? $item->name,
                        'image' => ImageUrl::from($productImagePath, 's3', $productImagePath),
                    ],
                    'productId' => $item->product_id,
                    'productVariantId' => $item->product_variant_id,
                    'sellerId' => $item->seller_id,
                    'seller' => $item->seller ? [
                        'id' => $item->seller->id,
                        'name' => $item->seller->shop_name ?? $item->seller->name,
                    ] : null,
                    'name' => $item->name,
                    'sku' => $item->sku,
                    'image' => ImageUrl::from($variantImagePath, 's3', $variantImagePath),
                    'price' => (int) $item->price,
                    'price_display' => MoneyFormatter::formatCurrency((int) $item->price, $currency),
                    'final_price' => $finalPrice,
                    'final_price_display' => MoneyFormatter::formatCurrency($finalPrice, $currency),
                    'old_price' => $oldPrice,
                    'old_price_display' => $oldPrice !== null
                        ? MoneyFormatter::formatCurrency($oldPrice, $currency)
                        : null,
                    'quantity' => (int) $item->quantity,
                    'lineTotal' => (int) $item->line_total,
                    'line_total_display' => MoneyFormatter::formatCurrency((int) $item->line_total, $currency),
                    'variant_label' => $variantLabel,
                    'variant_attributes' => $variantAttributes,
                ];
            }),
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function mapVariantAttributes(mixed $variant): array
    {
        if (! $variant || ! $variant->relationLoaded('attributeValues')) {
            return [];
        }

        return $variant->attributeValues
            ->map(function ($value) {
                return [
                    'id' => $value->id,
                    'name' => $value->productAttribute?->name,
                    'value' => $value->value,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @param  array<int, array<string, mixed>>  $attributes
     */
    private function formatVariantLabel(array $attributes, ?string $fallbackName): ?string
    {
        $label = collect($attributes)
            ->pluck('value')
            ->filter()
            ->implode(' | ');

        if ($label === '' && $fallbackName) {
            return $fallbackName;
        }

        return $label !== '' ? $label : null;
    }

    private function formatShippingAddress(mixed $address): mixed
    {
        $country = $this->resolveShippingCountry($address);

        if (is_null($address)) {
            return null;
        }

        if (is_array($address)) {
            $parts = [
                $address['address_line'] ?? $address['addressLine'] ?? null,
                $address['commune_name'] ?? $address['communeName'] ?? null,
                $address['district_name'] ?? $address['districtName'] ?? null,
                $address['province_name'] ?? $address['provinceName'] ?? null,
                $country,
            ];

            $parts = array_filter($parts);

            if (! empty($parts)) {
                return implode(', ', $parts);
            }

            return implode(', ', array_filter($address));
        }

        if (is_string($address) && $country) {
            return preg_replace('/\bKH\b/i', $country, $address) ?? $address;
        }

        return $address;
    }

    private function resolveShippingCountry(mixed $address): ?string
    {
        if (is_array($address)) {
            return $this->resolveCountryLabel(
                $address['country'] ?? $address['country_code'] ?? $address['countryCode'] ?? null
            );
        }

        if (is_string($address) && preg_match('/\b(Cambodia|KH)\b/i', $address, $matches)) {
            return $this->resolveCountryLabel($matches[1]);
        }

        return null;
    }

    private function resolveCountryLabel(?string $country): ?string
    {
        if (! $country) {
            return null;
        }

        $normalized = strtoupper(trim($country));

        return match ($normalized) {
            'KH', 'KHM' => 'Cambodia',
            default => $country,
        };
    }

    private function formatPhoneNumber(?string $phone, ?string $country = null): ?string
    {
        $normalized = trim((string) $phone);

        if ($normalized === '') {
            return null;
        }

        if (str_starts_with($normalized, '+')) {
            return $normalized;
        }

        $country = strtolower((string) $country);

        if ($country === 'kh' || $country === 'cambodia') {
            if (str_starts_with($normalized, '855')) {
                return '+'.$normalized;
            }

            return '+855 '.$normalized;
        }

        return $normalized;
    }
}
