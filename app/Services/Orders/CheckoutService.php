<?php

namespace App\Services\Orders;

use App\Constants\OrderStatus;
use App\Constants\ShippingMethod;
use App\Models\CambodiaCommune;
use App\Models\CambodiaDistrict;
use App\Models\CambodiaProvince;
use App\Models\Checkout;
use App\Models\CheckoutAddress;
use App\Models\ProductVariant;
use App\Models\SellerOrder;
use App\Models\SellerOrderItem;
use App\Models\Shipment;
use App\Services\Shipping\FakeCarrierAdapter;
use App\Services\Shipping\ShippingService;
use App\Services\Shipping\ViettelPostAdapter;
use App\Support\CurrencyContext;
use App\Support\ExchangeRateProvider;
use App\Support\MoneyFormatter;
use App\Support\PriceChecksum;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\Log;
use App\Services\Orders\OrderInventoryService;

class CheckoutService
{
    public function __construct(
        private readonly ShippingService $shippingService,
        private OrderInventoryService $inventoryService
    ) {
    }

    public function preview(array $payload): array
    {
        $items = $payload['items'] ?? [];
        $variants = $this->loadVariants($items);
        $shippingAddress = $this->resolveShippingAddress($payload['shipping_address'] ?? []);
        $currencySnapshot = $this->resolveCurrencySnapshot();

        $resolvedItems = [];
        $itemsSubtotal = 0;

        foreach ($items as $item) {
            $variantId = (int) $item['variant_id'];
            $quantity = (int) $item['quantity'];
            $variant = $variants->get($variantId);

            if (!$variant) {
                throw new InvalidArgumentException("Variant {$variantId} not found.");
            }

            if ($variant->stock < $quantity) {
                throw new InvalidArgumentException("Variant {$variant->sku} is out of stock.");
            }

            $price = (int) $variant->final_price;
            $lineTotal = $price * $quantity;
            $itemsSubtotal += $lineTotal;

            $resolvedItems[] = [
                'variant_id' => $variant->getKey(),
                'product_id' => $variant->product_id,
                'seller_id' => $variant->product?->seller_id,
                'name' => $variant->name ?? $variant->product?->name ?? 'Product',
                'sku' => $variant->sku,
                'price' => $price,
                'quantity' => $quantity,
                'line_total' => $lineTotal,
                'image_url' => $variant->image_url ?? $variant->product?->image_url,
            ];
        }

        $shippingPayload = $payload['shipping'] ?? [];
        $shippings = $this->calculateShippingFee($shippingPayload, $shippingAddress, $items);
        $discountTotal = $this->calculateDiscount($payload, $resolvedItems);
        $shippingFee = (int) $shippings['fee'] ?? 0;
        $grandTotal = max(0, $itemsSubtotal + $shippingFee - $discountTotal);
        $shippingServicePartner = $shippings['main_services'] ?? null;

        $summary = [
            'items_subtotal' => $itemsSubtotal,
            'shipping_fee' => $shippingFee,
            'discount_total' => $discountTotal,
            'grand_total' => $grandTotal,
        ];
        $summaryDisplay = [
            'items_subtotal' => $this->formatDisplayAmount($itemsSubtotal, $currencySnapshot),
            'shipping_fee' => $this->formatDisplayAmount($shippingFee, $currencySnapshot),
            'discount_total' => $this->formatDisplayAmount($discountTotal, $currencySnapshot),
            'grand_total' => $this->formatDisplayAmount($grandTotal, $currencySnapshot),
        ];
        $providerKey = $this->resolveShippingMethod($shippingPayload);

        return [
            'items' => $resolvedItems,
            'summary' => $summary,
            'shipping' => [
                'provider' => $providerKey,
                'service_code' => $shippingServicePartner ?? null,
            ],
            'shipping_address' => $shippingAddress,
            'summary_display' => $summaryDisplay,
            'currency_snapshot' => $currencySnapshot,
        ];
    }

    public function createCheckout(array $payload, ?array $preview = null): Checkout
    {
        $preview ??= $this->preview($payload);
        $shippingAddress = $payload['shipping_address'] ?? [];
        $payment = $payload['payment'] ?? [];
        $payment['currency'] = config('currency.base', 'USD');
        $checkoutNumber = Str::upper(Str::random(12));
        $currencySnapshot = $preview['currency_snapshot'] ?? $this->resolveCurrencySnapshot();

        return DB::transaction(function () use ($payload, $preview, $shippingAddress, $payment, $checkoutNumber, $currencySnapshot) {
            $order = $this->createOrderShiping($payload, $preview);
            try {
                $resolvedShippingAddress = $preview['shipping_address'] ?? $this->resolveShippingAddress($shippingAddress);
                $grandTotalBase = $preview['summary']['grand_total'];

                $checkout = Checkout::query()->create([
                    'checkout_number' => $checkoutNumber,
                    'user_id' => $this->resolveUserId($payload),
                    'status' => 'placed',
                    'payment_status' => 'pending',
                    'currency' => config('currency.base', 'USD'),
                    'base_currency' => $currencySnapshot['base_currency'],
                    'grand_total_base' => $grandTotalBase,
                    'display_currency' => $currencySnapshot['display_currency'],
                    'display_exchange_rate' => $currencySnapshot['exchange_rate'],
                    'display_grand_total' => $this->convertBaseToDisplay($grandTotalBase, $currencySnapshot),
                    'subtotal' => $preview['summary']['items_subtotal'],
                    // 'tax_total' => 0,
                    'discount_total' => $preview['summary']['discount_total'],
                    'shipping_total' => $preview['summary']['shipping_fee'],
                    'total' => $preview['summary']['grand_total'],
                    'meta' => [
                        'shipping' => $payload['shipping'] ?? null,
                        'payment' => $payment,
                        'shipping_address' => $resolvedShippingAddress,
                    ],
                ]);


                $sellerOrders = $this->createSellerOrders($checkout, $preview, $payload, $resolvedShippingAddress, $order);
                $checkout = $checkout->setRelation('sellerOrders', $sellerOrders);

                //update stock
                $this->updateStockInventorie($order);
                $this->inventoryService->adjustForCheckout($checkout);

                $this->snapshotAddress($checkout, $resolvedShippingAddress);

                return $checkout;
            } catch (\Exception $e) {
                Log::error('createCheckout error', ['exception' => $e]);
                $traceCodes = $order['trace_codes'];

                foreach ($traceCodes as $item) {

                    $traceCode = $item['trace_code'];
                    try {
                        $this->shippingService->cancelOrder($traceCode);
                        Log::info(sprintf('cancel order %s success', $traceCode));
                    } catch (\Exception $e) {
                        //TODO retry cancel order
                        Log::error(sprintf('cancel order error trace_code: %s', $traceCode), ['exception' => $e]);
                    }
                }

                throw new HttpResponseException(
                    response()->json([
                        'message' => 'Create checkout error',
                    ], 500)
                );
            }

        });
    }

    private function createOrderShiping(array $payload, array $preview): array
    {
        $shippingPayload = $payload['shipping'] ?? [];
        $providerKey = $this->resolveShippingMethod($shippingPayload);
        $provider = $this->resolveShippingProvider($providerKey);
        $shippingAddress = $this->resolveShippingAddress($payload['shipping_address'] ?? []);
        $customer = $payload['customer'] ?? [];
        $shippingFee = $preview['summary']['shipping_fee'];
        $serviceCode = $preview['shipping']['service_code'];

        $items = $payload['items'];
        $this->shippingService->setProvider($provider, $providerKey);

        $order = $this->shippingService->createOrder([
            'address' => $shippingAddress,
            'items' => $items,
            'customer' => $customer,
            'shipping_fee' => $shippingFee,
            'service_code' => $serviceCode,
        ]);
        return $order;
    }

    private function calculateShippingFee(array $shippingPayload, array $address, array $items): array
    {
        $providerKey = $this->resolveShippingMethod($shippingPayload);
        $provider = $this->resolveShippingProvider($providerKey);
        $this->shippingService->setProvider($provider, $providerKey);
        $fee = $this->shippingService->calcFee(['address' => $address, 'items' => $items]);

        return $fee;
    }

    private function resolveShippingMethod(array $shippingPayload): string
    {
        return $shippingPayload['provider']
            ?? config('shipping.provider', 'fake');
    }

    private function resolveShippingAddress(array $address): array
    {
        $provinceCode = $address['province_code'];
        $districtCode = $address['district_code'];
        $communesCode = $address['commune_code'];
        $provinceId = $address['province_id'];
        $districtId = $address['district_id'];
        $communesId = $address['commune_id'];
        $provinceName = $address['province'];
        $districtName = $address['district'];
        $communesName = $address['commune'];
        $postOffice = $address['post_office'];
        // $province = $provinceId ? CambodiaProvince::query()->find($provinceId) : null;
        // $district = $districtId ? CambodiaDistrict::query()->find($districtId) : null;
        // $commune = $communeId ? CambodiaCommune::query()->find($communeId) : null;

        return [
            'province_id' => $provinceId,
            'province' => $provinceName,
            'province_code' => $provinceCode,
            'district_id' => $districtId,
            'district' => $districtName,
            'district_code' => $districtCode,
            'commune_id' => $communesId,
            'commune' => $communesName,
            'commune_code' => $communesCode,
            'post_office' => $postOffice,
            'address_line' => $address['address_line'] ?? '',
            'country' => $address['country'] ?? 'KH',
        ];
    }

    private function calculateDiscount(array $payload, array $items): int
    {
        return 0;
    }

    private function resolveShippingProvider(string $providerKey)
    {
        return match ($providerKey) {
            'fake' => new FakeCarrierAdapter,
            'viettelpost', 'viettel_post' => new ViettelPostAdapter,
            default => throw new InvalidArgumentException("Unsupported shipping provider [{$providerKey}]"),
        };
    }

    private function loadVariants(array $items): Collection
    {

        $variantIds = collect($items)->pluck('variant_id')->map(fn($id) => (int) $id)->all();

        return ProductVariant::query()
            ->with('product')
            ->whereIn('id', $variantIds)
            ->get()
            ->keyBy('id');
    }

    private function resolveUserId(array $payload): ?int
    {

        if (!empty($payload['user_id'])) {
            return (int) $payload['user_id'];
        }

        $customer = $payload['customer'] ?? [];

        return $customer['type'] === 'user' ? auth()->id() : null;
    }

    private function formatShippingAddress(array $address): string
    {
        $parts = [
            $address['address_line'] ?? null,
            $address['commune_name'] ?? null,
            $address['district_name'] ?? null,
            $address['province_name'] ?? null,
            $this->formatCountry($address['country'] ?? null),
        ];

        return implode(', ', array_filter($parts));
    }

    private function formatCountry(?string $country): ?string
    {
        if (!$country) {
            return null;
        }

        $normalized = strtoupper(trim($country));

        return match ($normalized) {
            'KH', 'KHM' => 'Cambodia',
            default => $country,
        };
    }

    private function snapshotAddress(Checkout $checkout, array $address): void
    {
        CheckoutAddress::query()->updateOrCreate(
            ['checkout_id' => $checkout->id],
            [
                'province_id' => $address['province_id'] ?? 0,
                'province_name' => $address['province_name'] ?? '',
                'district_id' => $address['district_id'] ?? 0,
                'district_name' => $address['district_name'] ?? '',
                'commune_id' => $address['commune_id'] ?? 0,
                'commune_name' => $address['commune_name'] ?? '',
                'address_line' => $address['address_line'] ?? '',
                'country' => $address['country'] ?? 'KH',
            ]
        );
    }

    private function createSellerOrders(Checkout $checkout, array $preview, array $payload, array $shippingAddress, array $order)
    {
        $sellerOrders = [];
        $currencySnapshot = $preview['currency_snapshot'] ?? $this->resolveCurrencySnapshot();
        $initialStatus = $this->resolveInitialSellerOrderStatus($payload);
        $traceCodes = $order['trace_codes'];
        $items = $preview['items'] ?? [];

        foreach ($traceCodes as $traceCode) {
            $orderShipment = $traceCode['order_shipment'];

            $shippingFee = $orderShipment['shipping_fee'] ?? 0;
            $warehouseId = $orderShipment['warehouse_order'];
            $sellerId = $orderShipment['seller_id'];
            $subtotal = $orderShipment['total_price'];
            $variantItems = $orderShipment['variant_items'];

            $discount = 0;
            $orderNumber = $this->generateSellerOrderNumber();
            $customer = $payload['customer'] ?? [];

            $sellerOrder = SellerOrder::query()->create([
                'seller_order_number' => $orderNumber,
                'checkout_id' => $checkout->id,
                'user_id' => $checkout->user_id,
                'seller_id' => $sellerId ?: null,
                'warehouse_id' => $warehouseId,
                'status' => $initialStatus,
                'currency' => $checkout->currency,
                'base_currency' => $currencySnapshot['base_currency'],
                'total_base_amount' => max(0, $subtotal + $shippingFee - $discount),
                'display_currency' => $currencySnapshot['display_currency'],
                'display_exchange_rate' => $currencySnapshot['exchange_rate'],
                'display_total_amount' => $this->convertBaseToDisplay(
                    max(0, $subtotal + $shippingFee - $discount),
                    $currencySnapshot
                ),
                'subtotal' => $subtotal,
                'discount_total' => $discount,
                'shipping_total' => $shippingFee,
                'total' => max(0, $subtotal + $shippingFee - $discount),
                'shipping_method' => ShippingMethod::STANDARD->value ?? null,
                'shipping_address' => $this->formatShippingAddress($shippingAddress),
                'customer_name' => $customer['name'] ?? null,
                'customer_email' => $customer['email'] ?? null,
                'customer_phone' => $customer['phone'] ?? null,
                'meta' => [
                    'shipping' => $payload['shipping'] ?? null,
                    'payment' => $payload['payment'] ?? null,
                    'shipping_address' => $shippingAddress,
                ],
            ]);

            foreach ($variantItems as $variantItem) {
                $item = collect($items)->firstWhere('variant_id', $variantItem['variant_id']);

                SellerOrderItem::query()->create([
                    'seller_order_id' => $sellerOrder->id,
                    'product_id' => $item['product_id'],
                    'product_variant_id' => $item['variant_id'],
                    'seller_id' => $sellerId ?: null,
                    'sku' => $item['sku'],
                    'name' => $item['name'],
                    'price' => $item['price'],
                    'quantity' => $item['quantity'],
                    'line_total' => $item['line_total'],
                    'image_url' => $item['image_url'],
                ]);
            }

            if (!empty($payload['shipping'])) {

                Shipment::query()->create([
                    'seller_order_id' => $sellerOrder->id,
                    'provider' => $preview['shipping']['provider'] ?? 'unknown',
                    'service_code' => json_encode($orderShipment, JSON_UNESCAPED_UNICODE) ?? null,
                    'fee' => $shippingFee,
                    'status' => OrderStatus::PENDING->value,
                    'tracking_code' => $traceCode['trace_code'],
                    'raw_request' => $payload['shipping'],
                    'raw_response' => null,
                ]);
            }

            $sellerOrders[] = $sellerOrder->load('items');
        }

        return collect($sellerOrders);
    }

    private function generateSellerOrderNumber(): string
    {
        return now()->format('ymd') . Str::upper(Str::random(8));
    }

    private function resolveInitialSellerOrderStatus(array $payload): string
    {
        $method = strtolower((string) ($payload['payment']['method'] ?? ''));

        if (in_array($method, ['khqr', 'emoney'], true)) {
            return SellerOrder::STATUS_WAITING_PAYMENT;
        }

        return SellerOrder::STATUS_WAITING_CONFIRMATION;
    }

    public function buildPriceChecksum(array $summary, ?string $currency = null): string
    {
        $currency ??= config('currency.base', 'USD');
        $itemsSubtotal = (int) ($summary['items_subtotal'] ?? 0);
        $shippingFee = (int) ($summary['shipping_fee'] ?? 0);
        $discountTotal = (int) ($summary['discount_total'] ?? 0);
        $grandTotal = (int) ($summary['grand_total'] ?? 0);

        return PriceChecksum::hash(
            $itemsSubtotal,
            $shippingFee,
            $discountTotal,
            $grandTotal,
            $currency
        );
    }

    /**
     * Resolve currency context for the current request.
     *
     * @return array{base_currency:string,display_currency:string,exchange_rate:float}
     */
    private function resolveCurrencySnapshot(): array
    {
        $baseCurrency = strtoupper(config('currency.base', 'USD'));
        $displayCurrency = $baseCurrency;

        if (app()->bound(CurrencyContext::class)) {
            $displayCurrency = app(CurrencyContext::class)->displayCurrency;
        } else {
            $displayCurrency = strtoupper(config('currency.default', $baseCurrency));
        }

        $rates = ExchangeRateProvider::rates($baseCurrency);
        $exchangeRate = (float) ($rates[$displayCurrency] ?? 1.0);

        if ($exchangeRate <= 0) {
            $exchangeRate = 1.0;
        }

        return [
            'base_currency' => $baseCurrency,
            'display_currency' => strtoupper($displayCurrency),
            'exchange_rate' => $exchangeRate,
        ];
    }

    private function convertBaseToDisplay(int $amount, array $currencySnapshot): float
    {
        $base = $currencySnapshot['base_currency'];
        $display = $currencySnapshot['display_currency'];
        $rate = $currencySnapshot['exchange_rate'] ?: 1.0;

        $normalizedBase = $this->toMajorUnits($amount, $base);

        if ($display === $base) {
            return $normalizedBase;
        }

        return $normalizedBase / $rate;
    }

    private function formatDisplayAmount(int $amount, array $currencySnapshot): string
    {
        return MoneyFormatter::formatCurrency($amount, $currencySnapshot['display_currency'] ?? null);
    }

    private function toMajorUnits(int $amount, string $currency): float
    {
        $zeroDecimals = ['JPY', 'KRW', 'VND', 'KHR'];

        if (in_array($currency, $zeroDecimals, true)) {
            return (float) $amount;
        }

        return $amount / 100;
    }

    public function updateStockInventorie($order): void
    {
        Log::info('updateStockInventorie', (array) $order);

        DB::transaction(function () use ($order) {

            $traceCodes = $order['trace_codes'];
            foreach ($traceCodes as $traceCode) {
                $variantItems = $traceCode['order_shipment']['variant_items'];
                $warehouseOrder = $traceCode['order_shipment']['warehouse_order'];

                foreach ($variantItems as $variantItem) {
                    $quantity = $variantItem['quantity'];

                    $inventorie = DB::table('inventories')
                        ->lockForUpdate()
                        ->where('product_variant_id', $variantItem['variant_id'])
                        ->where('warehouse_id', $warehouseOrder)
                        ->first();

                    DB::table('inventories')
                        ->where('id', $inventorie->id)
                        ->update([
                            'stock' => $inventorie->stock - $quantity,
                            'sold' => $inventorie->sold + $quantity
                        ]);
                }
            }
        });
    }
}
