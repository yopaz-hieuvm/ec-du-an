<?php

namespace Database\Seeders;

use App\Models\Checkout;
use App\Models\CheckoutAddress;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\SellerOrder;
use App\Models\SellerOrderItem;
use App\Models\SellerOrderStatusHistory;
use App\Support\ImageUrl;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class OrderTrackingSeeder extends Seeder
{
    private const KM_TRANSLATIONS = [
        'ordered' => ['label' => 'ការបញ្ជាទិញត្រូវបានដាក់', 'description' => 'ការបញ្ជាទិញត្រូវបានដាក់'],
        'payment_confirmed' => ['label' => 'ការទូទាត់ត្រូវបានបញ្ជាក់', 'description' => 'ការទូទាត់ត្រូវបានបញ្ជាក់'],
        'packaging' => ['label' => 'កំពុងខ្ចប់', 'description' => 'ការបញ្ជាទិញកំពុងរៀបចំ'],
        'ready_to_ship' => ['label' => 'រួចរាល់សម្រាប់ដឹកជញ្ជូន', 'description' => 'ខ្ចប់រួច និងរួចរាល់ចេញពីឃ្លាំង'],
        'handover' => ['label' => 'ប្រគល់ឲ្យក្រុមហ៊ុនដឹកជញ្ជូន', 'description' => 'កញ្ចប់បានបញ្ជូនឲ្យក្រុមហ៊ុនដឹកជញ្ជូន'],
        'delivering' => ['label' => 'កំពុងដឹកជញ្ជូន', 'description' => 'កំពុងដឹកជញ្ជូន'],
        'delivered' => ['label' => 'ដឹកជញ្ជូនរួច', 'description' => 'កញ្ចប់ត្រូវបានដឹកជញ្ជូនជោគជ័យ'],
        'waiting_payment' => ['label' => 'កំពុងរង់ចាំការទូទាត់', 'description' => 'កំពុងរង់ចាំការទូទាត់'],
        'waiting_confirmation' => ['label' => 'កំពុងរង់ចាំការបញ្ជាក់', 'description' => 'អ្នកលក់កំពុងពិនិត្យបញ្ជាទិញ'],
        'cancellation_requested' => ['label' => 'បានស្នើសុំលុបចោល', 'description' => 'អតិថិជនស្នើសុំលុបចោល'],
        'cancelled' => ['label' => 'បានលុបចោល', 'description' => 'ការបញ្ជាទិញត្រូវបានលុបចោល និងសងប្រាក់វិញ'],
        'return_initiated' => ['label' => 'បានចាប់ផ្តើមត្រឡប់', 'description' => 'អតិថិជនស្នើសុំត្រឡប់ទំនិញ'],
        'returned' => ['label' => 'បានត្រឡប់រួច', 'description' => 'ទំនិញត្រឡប់មកហើយ និងសងប្រាក់វិញ'],
    ];

    public function run(): void
    {
        $product = Product::query()->with('variants', 'seller')->first();

        if (! $product) {
            return;
        }
        $variant = $product->variants->first();
        $basePrice = $this->resolvePrice($product, $variant);

        $deliveringItems = [
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-1', name: $variant?->name ?? $product->name, priceOverride: $basePrice),
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-2', name: ($variant?->name ?? $product->name).' Limited', priceOverride: max(1000, $basePrice - 1500)),
        ];

        $this->seedSellerOrder(
            orderNumber: 'MS-00045',
            status: 'delivering',
            paymentStatus: 'paid',
            customer: [
                'name' => 'Evelyn Stark',
                'email' => 'evelyn.stark@example.com',
                'phone' => '+1 202-555-0145',
            ],
            shipping: [
                'method' => 'Express',
                'address' => '742 Evergreen Terrace, Springfield, USA',
                'meta' => [
                    'carrier' => 'Viettel Post',
                    'tracking_number' => '#VTPCAM249981646',
                    'estimated_delivery_date' => '2025-06-18',
                ],
            ],
            monetary: $this->monetaryFromItems(
                $deliveringItems,
                discountTotal: max(500, (int) round($basePrice * 0.08))
            ),
            createdAt: Carbon::create(2025, 6, 15, 8, 29, 0, 'UTC'),
            updatedAt: Carbon::create(2025, 6, 16, 8, 29, 0, 'UTC'),
            items: $deliveringItems,
            timeline: [
                $this->timelineEntry('ordered', 'Order placed', Carbon::create(2025, 6, 15, 8, 29, 0, 'UTC')),
                $this->timelineEntry('payment_confirmed', 'Payment confirmed', Carbon::create(2025, 6, 15, 8, 32, 0, 'UTC')),
                $this->timelineEntry('packaging', 'Packaging', Carbon::create(2025, 6, 15, 13, 55, 0, 'UTC'), 'Order is being prepared'),
                $this->timelineEntry('ready_to_ship', 'Ready to ship', Carbon::create(2025, 6, 15, 14, 32, 0, 'UTC'), 'Packed & ready to leave the warehouse'),
                $this->timelineEntry('handover', 'Handed over to carrier', Carbon::create(2025, 6, 16, 7, 32, 0, 'UTC'), 'Parcel transferred to carrier'),
                $this->timelineEntry('delivering', 'Delivering', Carbon::create(2025, 6, 16, 8, 29, 0, 'UTC'), 'Out for delivery'),
            ]
        );

        $completedItems = [
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-3', name: ($variant?->name ?? $product->name).' Pro', priceOverride: $basePrice + 1800),
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-4', name: ($variant?->name ?? $product->name).' Case Bundle', priceOverride: max(1000, $basePrice - 1200)),
        ];

        $this->seedSellerOrder(
            orderNumber: 'MS-00046',
            status: 'completed',
            paymentStatus: 'paid',
            customer: [
                'name' => 'Marcus Reed',
                'email' => 'marcus.reed@example.com',
                'phone' => '+1 415-555-0126',
            ],
            shipping: [
                'method' => 'Standard',
                'address' => '1169 Mission St, San Francisco, CA',
                'meta' => [
                    'carrier' => 'Viettel Post',
                    'tracking_number' => '#VTPCAM24991646',
                    'estimated_delivery_date' => '2025-06-20',
                ],
            ],
            monetary: $this->monetaryFromItems($completedItems),
            createdAt: Carbon::create(2025, 6, 18, 9, 12, 0, 'UTC'),
            updatedAt: Carbon::create(2025, 6, 20, 10, 15, 0, 'UTC'),
            items: $completedItems,
            timeline: [
                $this->timelineEntry('ordered', 'Order placed', Carbon::create(2025, 6, 18, 9, 12, 0, 'UTC')),
                $this->timelineEntry('payment_confirmed', 'Payment confirmed', Carbon::create(2025, 6, 18, 9, 15, 0, 'UTC')),
                $this->timelineEntry('packaging', 'Packaging', Carbon::create(2025, 6, 18, 10, 45, 0, 'UTC'), 'Order is being prepared'),
                $this->timelineEntry('ready_to_ship', 'Ready to ship', Carbon::create(2025, 6, 18, 12, 15, 0, 'UTC'), 'Packed & ready to leave the warehouse'),
                $this->timelineEntry('handover', 'Handed over to carrier', Carbon::create(2025, 6, 18, 13, 5, 0, 'UTC'), 'Parcel transferred to carrier'),
                $this->timelineEntry('delivering', 'Delivering', Carbon::create(2025, 6, 19, 8, 45, 0, 'UTC'), 'Out for delivery'),
                $this->timelineEntry('delivered', 'Delivered', Carbon::create(2025, 6, 20, 9, 55, 0, 'UTC'), 'Parcel delivered successfully'),
            ]
        );

        $waitingPaymentItems = [
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-5', name: $variant?->name ?? $product->name),
        ];

        $this->seedSellerOrder(
            orderNumber: 'MS-00047',
            status: 'waiting_payment',
            paymentStatus: 'pending',
            customer: [
                'name' => 'Naomi Walters',
                'email' => 'naomi.walters@example.com',
                'phone' => '+1 917-555-0103',
            ],
            shipping: [
                'method' => 'Standard',
                'address' => '14 Beacon St, Boston, MA',
                'meta' => [
                    'estimated_delivery_date' => '2025-06-25',
                ],
            ],
            monetary: $this->monetaryFromItems(
                $waitingPaymentItems,
                shippingTotal: 1200
            ),
            createdAt: Carbon::create(2025, 6, 17, 9, 5, 0, 'UTC'),
            updatedAt: Carbon::create(2025, 6, 17, 9, 7, 0, 'UTC'),
            items: $waitingPaymentItems,
            timeline: [
                $this->timelineEntry('ordered', 'Order placed', Carbon::create(2025, 6, 17, 9, 5, 0, 'UTC')),
                $this->timelineEntry('waiting_payment', 'Waiting for payment', Carbon::create(2025, 6, 17, 9, 7, 0, 'UTC'), 'Awaiting payment confirmation'),
            ]
        );

        $waitingConfirmationItems = [
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-6', name: ($variant?->name ?? $product->name).' Bundle', priceOverride: max(1000, (int) round($basePrice * 0.9)), quantity: 2),
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-7', name: ($variant?->name ?? $product->name).' Charger', priceOverride: $basePrice + 900),
        ];

        $this->seedSellerOrder(
            orderNumber: 'MS-00048',
            status: 'waiting_confirmation',
            paymentStatus: 'paid',
            customer: [
                'name' => 'Leo Castillo',
                'email' => 'leo.castillo@example.com',
                'phone' => '+1 310-555-0119',
            ],
            shipping: [
                'method' => 'Economy',
                'address' => '905 Vine St, Los Angeles, CA',
                'meta' => [
                    'estimated_delivery_date' => '2025-06-28',
                ],
            ],
            monetary: $this->monetaryFromItems(
                $waitingConfirmationItems,
                discountTotal: (int) round($this->sumLineTotals($waitingConfirmationItems) * 0.05)
            ),
            createdAt: Carbon::create(2025, 6, 19, 11, 42, 0, 'UTC'),
            updatedAt: Carbon::create(2025, 6, 19, 12, 2, 0, 'UTC'),
            items: $waitingConfirmationItems,
            timeline: [
                $this->timelineEntry('ordered', 'Order placed', Carbon::create(2025, 6, 19, 11, 42, 0, 'UTC')),
                $this->timelineEntry('payment_confirmed', 'Payment confirmed', Carbon::create(2025, 6, 19, 11, 46, 0, 'UTC')),
                $this->timelineEntry('waiting_confirmation', 'Waiting for confirmation', Carbon::create(2025, 6, 19, 12, 2, 0, 'UTC'), 'Seller is reviewing the order'),
            ]
        );

        $cancelledItems = [
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-8', name: ($variant?->name ?? $product->name).' Travel Edition', priceOverride: max(800, $basePrice - 800)),
        ];

        $this->seedSellerOrder(
            orderNumber: 'MS-00049',
            status: 'cancelled',
            paymentStatus: 'refunded',
            customer: [
                'name' => 'Ivy Chen',
                'email' => 'ivy.chen@example.com',
                'phone' => '+65 6400 1234',
            ],
            shipping: [
                'method' => 'Standard',
                'address' => '12 Marina View, Singapore',
                'meta' => [
                    'cancel_reason' => 'Customer requested cancellation before shipment',
                ],
            ],
            monetary: $this->monetaryFromItems(
                $cancelledItems,
                discountTotal: (int) round($this->sumLineTotals($cancelledItems) * 0.03)
            ),
            createdAt: Carbon::create(2025, 6, 14, 16, 10, 0, 'UTC'),
            updatedAt: Carbon::create(2025, 6, 14, 18, 25, 0, 'UTC'),
            items: $cancelledItems,
            timeline: [
                $this->timelineEntry('ordered', 'Order placed', Carbon::create(2025, 6, 14, 16, 10, 0, 'UTC')),
                $this->timelineEntry('payment_confirmed', 'Payment confirmed', Carbon::create(2025, 6, 14, 16, 14, 0, 'UTC')),
                $this->timelineEntry('cancellation_requested', 'Cancellation requested', Carbon::create(2025, 6, 14, 17, 5, 0, 'UTC'), 'Buyer asked to cancel the order'),
                $this->timelineEntry('cancelled', 'Cancelled', Carbon::create(2025, 6, 14, 18, 25, 0, 'UTC'), 'Order cancelled and refunded'),
            ]
        );

        $packagingItems = [
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-9', name: ($variant?->name ?? $product->name).' Starter Pack', priceOverride: $basePrice + 500),
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-10', name: ($variant?->name ?? $product->name).' Sleeve', priceOverride: max(700, $basePrice - 1100)),
        ];

        $this->seedSellerOrder(
            orderNumber: 'MS-00050',
            status: 'packaging',
            paymentStatus: 'paid',
            customer: [
                'name' => 'Ravi Patel',
                'email' => 'ravi.patel@example.com',
                'phone' => '+44 20 7946 0958',
            ],
            shipping: [
                'method' => 'Express',
                'address' => '221B Baker Street, London, UK',
                'meta' => [
                    'estimated_delivery_date' => '2025-06-23',
                ],
            ],
            monetary: $this->monetaryFromItems(
                $packagingItems,
                shippingTotal: 900
            ),
            createdAt: Carbon::create(2025, 6, 20, 9, 25, 0, 'UTC'),
            updatedAt: Carbon::create(2025, 6, 20, 14, 15, 0, 'UTC'),
            items: $packagingItems,
            timeline: [
                $this->timelineEntry('ordered', 'Order placed', Carbon::create(2025, 6, 20, 9, 25, 0, 'UTC')),
                $this->timelineEntry('payment_confirmed', 'Payment confirmed', Carbon::create(2025, 6, 20, 9, 32, 0, 'UTC')),
                $this->timelineEntry('packaging', 'Packaging', Carbon::create(2025, 6, 20, 14, 15, 0, 'UTC'), 'Order is being prepared'),
            ]
        );

        $returnedItems = [
            $this->buildItem(product: $product, variant: $variant, skuFallback: 'SKU-11', name: ($variant?->name ?? $product->name).' Premium', priceOverride: $basePrice + 2500),
        ];

        $this->seedSellerOrder(
            orderNumber: 'MS-00051',
            status: 'returned',
            paymentStatus: 'refunded',
            customer: [
                'name' => 'Sophia Martinez',
                'email' => 'sophia.martinez@example.com',
                'phone' => '+1 305-555-0193',
            ],
            shipping: [
                'method' => 'Standard',
                'address' => '1600 Collins Ave, Miami Beach, FL',
                'meta' => [
                    'return_tracking_number' => '#VTPCAM30011234',
                ],
            ],
            monetary: $this->monetaryFromItems(
                $returnedItems,
                discountTotal: 0,
                shippingTotal: 0
            ),
            createdAt: Carbon::create(2025, 6, 10, 10, 0, 0, 'UTC'),
            updatedAt: Carbon::create(2025, 6, 24, 16, 45, 0, 'UTC'),
            items: $returnedItems,
            timeline: [
                $this->timelineEntry('ordered', 'Order placed', Carbon::create(2025, 6, 10, 10, 0, 0, 'UTC')),
                $this->timelineEntry('payment_confirmed', 'Payment confirmed', Carbon::create(2025, 6, 10, 10, 5, 0, 'UTC')),
                $this->timelineEntry('packaging', 'Packaging', Carbon::create(2025, 6, 10, 12, 20, 0, 'UTC'), 'Order is being prepared'),
                $this->timelineEntry('ready_to_ship', 'Ready to ship', Carbon::create(2025, 6, 10, 13, 40, 0, 'UTC')),
                $this->timelineEntry('handover', 'Handed over to carrier', Carbon::create(2025, 6, 10, 15, 5, 0, 'UTC')),
                $this->timelineEntry('delivering', 'Delivering', Carbon::create(2025, 6, 11, 8, 20, 0, 'UTC')),
                $this->timelineEntry('delivered', 'Delivered', Carbon::create(2025, 6, 12, 9, 55, 0, 'UTC')),
                $this->timelineEntry('return_initiated', 'Return initiated', Carbon::create(2025, 6, 20, 11, 10, 0, 'UTC'), 'Customer requested a return'),
                $this->timelineEntry('returned', 'Returned', Carbon::create(2025, 6, 24, 16, 45, 0, 'UTC'), 'Item returned and refunded'),
            ]
        );
    }

    private function seedSellerOrder(
        string $orderNumber,
        string $status,
        string $paymentStatus,
        array $customer,
        array $shipping,
        array $monetary,
        Carbon $createdAt,
        Carbon $updatedAt,
        array $items,
        array $timeline
    ): void {
        $checkout = Checkout::query()->updateOrCreate(
            ['checkout_number' => $orderNumber],
            [
                'user_id' => 1,
                'status' => $paymentStatus === 'paid' ? 'paid' : $paymentStatus,
                'payment_status' => $paymentStatus,
                'currency' => 'USD',
                'subtotal' => $monetary['subtotal'],
                'discount_total' => $monetary['discount_total'],
                'shipping_total' => $monetary['shipping_total'],
                'total' => $monetary['total'],
                'meta' => [
                    'seeded' => true,
                ],
            ]
        );
        $checkout->forceFill([
            'created_at' => $createdAt,
            'updated_at' => $updatedAt,
        ])->saveQuietly();

        $sellerOrder = SellerOrder::query()->updateOrCreate(
            ['seller_order_number' => $orderNumber],
            [
                'checkout_id' => $checkout->id,
                'user_id' => $checkout->user_id,
                'seller_id' => $items[0]['seller_id'] ?? null,
                'status' => $status,
                'currency' => 'USD',
                'subtotal' => $monetary['subtotal'],
                'discount_total' => $monetary['discount_total'],
                'shipping_total' => $monetary['shipping_total'],
                'total' => $monetary['total'],
                'shipping_method' => $shipping['method'] ?? null,
                'shipping_address' => $shipping['address'] ?? null,
                'customer_name' => $customer['name'] ?? null,
                'customer_email' => $customer['email'] ?? null,
                'customer_phone' => $customer['phone'] ?? null,
                'meta' => $shipping['meta'] ?? [],
            ]
        );
        $sellerOrder->forceFill([
            'created_at' => $createdAt,
            'updated_at' => $updatedAt,
        ])->saveQuietly();

        $sellerOrder->items()->delete();

        foreach ($items as $item) {
            SellerOrderItem::query()->create([
                ...$item,
                'seller_order_id' => $sellerOrder->id,
            ]);
        }

        CheckoutAddress::query()->updateOrCreate(
            ['checkout_id' => $checkout->id],
            [
                'province_id' => 0,
                'province_name' => 'Seeded',
                'district_id' => 0,
                'district_name' => 'Seeded',
                'commune_id' => 0,
                'commune_name' => 'Seeded',
                'address_line' => $shipping['address'] ?? 'Seeded address',
                'country' => 'KH',
            ]
        );

        SellerOrderStatusHistory::query()
            ->where('seller_order_id', $sellerOrder->id)
            ->delete();

        foreach ($timeline as $entry) {
            $sellerOrder->statusHistories()->create($entry);
        }
    }

    private function buildItem(
        Product $product,
        ?ProductVariant $variant,
        string $skuFallback,
        string $name,
        ?int $priceOverride = null,
        int $quantity = 1
    ): array {
        $unitPrice = $priceOverride ?? $this->resolvePrice($product, $variant);
        $imagePath = $variant?->image_url ?? $product->image_url;

        return [
            'product_id' => $product->id,
            'product_variant_id' => $variant?->id,
            'seller_id' => $product->seller_id,
            'sku' => $variant?->sku ?? $skuFallback,
            'name' => $name,
            'price' => $unitPrice,
            'quantity' => $quantity,
            'line_total' => $unitPrice * $quantity,
            'image_url' => ImageUrl::from($imagePath, 's3', $imagePath),
        ];
    }

    private function monetaryFromItems(array $items, int $discountTotal = 0, int $shippingTotal = 0): array
    {
        $subtotal = $this->sumLineTotals($items);

        return [
            'subtotal' => $subtotal,
            'discount_total' => $discountTotal,
            'shipping_total' => $shippingTotal,
            'total' => max(0, $subtotal - $discountTotal + $shippingTotal),
        ];
    }

    private function sumLineTotals(array $items): int
    {
        return array_sum(array_column($items, 'line_total'));
    }

    private function timelineEntry(
        string $status,
        string $label,
        Carbon $happenedAt,
        ?string $description = null,
        ?string $labelKm = null,
        ?string $descriptionKm = null
    ): array {
        $description ??= $label;
        $translations = self::KM_TRANSLATIONS[$status] ?? null;
        $labelKm ??= $translations['label'] ?? $label;
        $descriptionKm ??= $translations['description'] ?? $description;

        return [
            'status' => $status,
            'label' => $label,
            'label_km' => $labelKm,
            'description' => $description,
            'description_km' => $descriptionKm,
            'happened_at' => $happenedAt,
        ];
    }

    private function resolvePrice(Product $product, ?ProductVariant $variant): int
    {
        return (int) ($variant?->final_price ?? $product->final_price ?? $product->price ?? 0);
    }
}
