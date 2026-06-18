<?php

namespace Tests\Feature;

use App\Models\Checkout;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\SellerOrder;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class OrderTrackingControllerTest extends TestCase
{
    public function test_index_returns_order_payload_when_number_matches(): void
    {
        $order = $this->createOrderRecord();

        $response = $this->get(route('orders.track', ['order_number' => $order->seller_order_number]));

        $response->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Orders/Track')
            ->where('orderNumber', $order->seller_order_number)
            ->where('order.orderNumber', $order->seller_order_number));
    }

    public function test_index_returns_null_when_order_not_found(): void
    {
        $response = $this->get(route('orders.track', ['order_number' => 'UNKNOWN-ORDER']));

        $response->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Orders/Track')
            ->where('orderNumber', 'UNKNOWN-ORDER')
            ->where('order', null));
    }

    private function createOrderRecord(): SellerOrder
    {
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create([
            'product_id' => $product->id,
            'is_default' => true,
        ]);
        $orderNumber = Str::upper(Str::random(10));

        $checkout = Checkout::query()->create([
            'checkout_number' => $orderNumber,
            'status' => 'paid',
            'payment_status' => 'paid',
            'currency' => 'USD',
            'subtotal' => 1_722_000,
            // 'tax_total' => 86_100,
            'discount_total' => 0,
            'shipping_total' => 20_000,
            'total' => 1_828_100,
            'meta' => [],
        ]);

        $order = SellerOrder::query()->create([
            'seller_order_number' => $orderNumber,
            'checkout_id' => $checkout->id,
            'status' => 'delivering',
            'currency' => 'USD',
            'subtotal' => 1_722_000,
            'discount_total' => 0,
            'shipping_total' => 20_000,
            'total' => 1_828_100,
            'customer_name' => 'Tracking Tester',
            'customer_email' => 'tracking@example.com',
            'customer_phone' => '123456789',
            'shipping_address' => '123 Test St',
            'shipping_method' => 'Express',
            'notes' => null,
            'meta' => [
                'carrier' => 'Test Carrier',
                'tracking_number' => 'TRACK-123',
                'estimated_delivery_date' => now()->addDays(2)->toDateString(),
            ],
        ]);

        $order->items()->create([
            'product_id' => $product->id,
            'product_variant_id' => $variant?->id,
            'seller_id' => $product->seller_id,
            'sku' => $variant?->sku ?? 'SKU-TRACK',
            'name' => $product->name,
            'price' => 410_000,
            'quantity' => 1,
            'line_total' => 410_000,
            'image_url' => $variant?->image_url ?? $product->image_url,
        ]);

        $order->statusHistories()->create([
            'status' => 'delivering',
            'label' => 'Delivering',
            'description' => 'Out for delivery',
            'happened_at' => now(),
        ]);

        return $order->fresh(['items', 'statusHistories']);
    }
}
