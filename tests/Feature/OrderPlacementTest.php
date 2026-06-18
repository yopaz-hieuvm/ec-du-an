<?php

namespace Tests\Feature;

use App\Models\CambodiaCommune;
use App\Models\CambodiaDistrict;
use App\Models\CambodiaProvince;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Checkout;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Seller;
use App\Models\SellerOrder;
use App\Services\Shipping\ShippingService;
use App\Support\PriceChecksum;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class OrderPlacementTest extends TestCase
{
    #[DataProvider('paymentMethodsProvider')]
    public function test_guest_can_place_order_with_payment_methods(string $method, string $expectedStatus): void
    {
        // Arrange
        $variant = $this->createVariant(price: 1000, stock: 10); // $10.00 in cents
        $quantity = 2;
        $shippingFee = 350; // $3.50 in cents
        $expected = $this->expectedTotals($variant->final_price, $quantity, $shippingFee);
        $this->mockShippingFee($shippingFee);
        [$province, $district, $commune] = $this->createLocation();

        $payload = $this->createPayload(
            variant: $variant,
            quantity: $quantity,
            shippingFee: $shippingFee,
            paymentMethod: $method,
            province: $province,
            district: $district,
            commune: $commune
        );

        // Act
        $response = $this->postJson('/api/orders', $payload);

        // Assert
        $response->assertStatus(201)
            ->assertJson(['status' => $expectedStatus])
            ->assertJsonStructure([
                'checkout_id',
                'payment' => [
                    'transaction_id',
                    'method',
                ],
            ]);

        $checkoutId = $response->json('checkout_id');
        $this->assertNotNull($checkoutId, 'Response must include checkout_id');

        $checkout = Checkout::query()->find($checkoutId);
        $this->assertNotNull($checkout, 'Checkout should be created');
        $this->assertSame($expected['grand_total'], $checkout->total);

        $sellerOrder = SellerOrder::query()->where('checkout_id', $checkout->id)->first();
        $this->assertNotNull($sellerOrder, 'SellerOrder should be created');
        $expectedOrderStatus = in_array($method, ['khqr', 'emoney'], true)
            ? SellerOrder::STATUS_WAITING_PAYMENT
            : SellerOrder::STATUS_WAITING_CONFIRMATION;
        $this->assertSame($expectedOrderStatus, $sellerOrder->status);

        $this->assertDatabaseHas('seller_order_items', [
            'seller_order_id' => $sellerOrder->id,
            'product_variant_id' => $variant->id,
            'quantity' => $quantity,
            'line_total' => $expected['items_subtotal'],
        ]);
        $this->assertDatabaseHas('payments', [
            'checkout_id' => $checkout->id,
            'provider' => $this->expectedPaymentProvider($method),
            'method' => $method,
        ]);
        $this->assertDatabaseHas('payment_allocations', [
            'seller_order_id' => $sellerOrder->id,
            'amount' => $sellerOrder->total,
        ]);
        $this->assertDatabaseHas('shipments', [
            'seller_order_id' => $sellerOrder->id,
            'provider' => 'viettel_post',
            'fee' => $shippingFee,
        ]);
        $this->assertDatabaseHas('checkout_addresses', [
            'checkout_id' => $checkout->id,
            'province_id' => $payload['shipping_address']['province_id'],
            'district_id' => $payload['shipping_address']['district_id'],
            'commune_id' => $payload['shipping_address']['commune_id'],
            'address_line' => $payload['shipping_address']['address_line'],
        ]);

        if ($method === 'cod') {
            $this->assertEquals('cod_pending', $response->json('transaction_status') ?? 'cod_pending');
            $this->assertEquals('placed', $response->json('checkout_status'));
            $this->assertSame($checkout->total, (int) ($response->json('payment.amount') ?? 0));
        }

        if ($method === 'khqr') {
            $payment = $response->json('payment');
            $this->assertNotEmpty($payment['qr_data'] ?? null);
            $this->assertNotEmpty($payment['expire_at'] ?? null);
            $this->assertTrue(base64_decode($payment['qr_data'], true) !== false, 'qr_data must be valid base64');
        }

        if ($method === 'emoney') {
            $payment = $response->json('payment');
            $this->assertNotEmpty($payment['redirect_url'] ?? null);
            $this->assertStringStartsWith('http', $payment['redirect_url']);
        }
    }

    public function test_price_change_returns_conflict(): void
    {
        // Arrange
        $variant = $this->createVariant(price: 800, stock: 5);
        $shippingFee = 500;
        $beforeCheckouts = Checkout::count();
        $this->mockShippingFee($shippingFee);
        [$province, $district, $commune] = $this->createLocation();

        $itemsSubtotal = $variant->final_price;
        $grandTotal = $itemsSubtotal + ($shippingFee + 100);

        $staleChecksum = $this->generatePriceChecksum(
            $itemsSubtotal,
            $shippingFee + 100,
            0,
            $grandTotal,
            config('currency.base', 'USD')
        );

        $payload = $this->createPayload(
            variant: $variant,
            quantity: 1,
            shippingFee: $shippingFee,
            paymentMethod: 'cod',
            province: $province,
            district: $district,
            commune: $commune,
            overrides: [
                'price_checksum' => $staleChecksum,
            ],
        );

        // Act
        $response = $this->postJson('/api/orders', $payload);

        // Assert
        $response->assertStatus(409)
            ->assertJson(['code' => 'PRICE_CHANGED']);
        $this->assertSame($beforeCheckouts, Checkout::count());
    }

    public function test_cart_items_are_removed_after_successful_order(): void
    {
        // Arrange
        $variant = $this->createVariant(price: 900, stock: 5);
        $shippingFee = 500;
        $this->mockShippingFee($shippingFee);
        [$province, $district, $commune] = $this->createLocation();
        $cart = Cart::query()->create([
            'token' => (string) Str::uuid(),
            'status' => 'open',
            'currency' => 'USD',
        ]);
        $cartItem = CartItem::query()->create([
            'cart_id' => $cart->id,
            'product_id' => $variant->product_id,
            'product_variant_id' => $variant->id,
            'quantity' => 1,
            'is_selected' => true,
        ]);
        // Totals are computed on read via resource; no persisted totals to recalc.

        $payload = $this->createPayload(
            variant: $variant,
            quantity: 1,
            shippingFee: 500,
            paymentMethod: 'cod',
            province: $province,
            district: $district,
            commune: $commune,
            overrides: [
                'cart_item_ids' => [$cartItem->id],
            ],
        );

        // Act
        $response = $this->postJson('/api/orders', $payload);

        // Assert
        $response->assertStatus(201);
        $this->assertDatabaseMissing('cart_items', ['id' => $cartItem->id]);
        $cart->refresh();
        $this->assertEquals('open', $cart->status);
        $this->assertSame(0, (int) $cart->items()->count());
    }

    public function test_invalid_location_ids_returns_validation_error(): void
    {
        $variant = $this->createVariant(price: 1000, stock: 5);
        $shippingFee = 300;
        $this->mockShippingFee($shippingFee);
        [$province, $district, $commune] = $this->createLocation();

        $payload = $this->createPayload(
            variant: $variant,
            quantity: 1,
            shippingFee: $shippingFee,
            paymentMethod: 'cod',
            province: $province,
            district: $district,
            commune: $commune,
            overrides: [
                'shipping_address' => [
                    'province_id' => 99999, // invalid
                ],
            ]
        );

        $this->postJson('/api/orders', $payload)->assertStatus(422);
    }

    public static function paymentMethodsProvider(): array
    {
        return [
            'cash_on_delivery' => ['cod', 'success'],
            'qr_payment' => ['khqr', 'qr'],
            'emoney_payment' => ['emoney', 'redirect'],
        ];
    }

    private function createPayload(
        ProductVariant $variant,
        int $quantity,
        int $shippingFee,
        string $paymentMethod,
        CambodiaProvince $province,
        CambodiaDistrict $district,
        CambodiaCommune $commune,
        array $overrides = []
    ): array {
        $customer = $this->createCustomer();
        $address = $this->createAddress($province, $district, $commune);
        $shipping = $this->createShippingConfig();
        $expected = $this->expectedTotals($variant->final_price, $quantity, $shippingFee);
        $currency = config('currency.base', 'USD');
        $priceChecksum = $this->generatePriceChecksum(
            $expected['items_subtotal'],
            $shippingFee,
            0,
            $expected['grand_total'],
            $currency
        );

        $base = [
            'items' => [
                [
                    'variant_id' => $variant->id,
                    'quantity' => $quantity,
                ],
            ],
            'cart_item_ids' => [],
            'customer' => $customer,
            'shipping_address' => $address,
            'shipping' => $shipping,
            'payment' => [
                'method' => $paymentMethod,
                'return_url' => 'https://example.com/return',
                'cancel_url' => 'https://example.com/cancel',
            ],
            'price_checksum' => $priceChecksum,
        ];

        return array_replace_recursive($base, $overrides);
    }

    private function createCustomer(): array
    {
        return [
            'type' => 'guest',
            'name' => 'Guest Buyer',
            'phone' => '0123456789',
            'email' => 'guest@example.com',
        ];
    }

    private function createAddress(CambodiaProvince $province, CambodiaDistrict $district, CambodiaCommune $commune): array
    {
        return [
            'province_id' => $province->id,
            'district_id' => $district->id,
            'commune_id' => $commune->id,
            'address_line' => 'House 123',
            'country' => 'KH',
        ];
    }

    private function createShippingConfig(): array
    {
        return [
            'method' => 'viettel_post',
            'service_code' => 'VT_FAST',
        ];
    }

    private function expectedTotals(int $unitPrice, int $quantity, int $shippingFee): array
    {
        $itemsSubtotal = $unitPrice * $quantity;
        $grandTotal = $itemsSubtotal + $shippingFee;

        return [
            'items_subtotal' => $itemsSubtotal,
            'grand_total' => $grandTotal,
        ];
    }

    private function mockShippingFee(int $shippingFee): void
    {
        $this->mock(ShippingService::class, function ($mock) use ($shippingFee) {
            $mock->shouldReceive('setProvider')->withAnyArgs()->andReturnNull();
            $mock->shouldReceive('calcFee')->withAnyArgs()->andReturn(['fee' => $shippingFee]);
        });
    }

    private function createVariant(int $price, int $stock): ProductVariant
    {
        $seller = Seller::query()->create([
            'email' => 'seller+'.Str::uuid().'@example.com',
            'shop_name' => 'Test Shop',
            'name' => 'Test Seller',
            'phone' => '0123456789',
            'address' => 'Seller Address',
            'status' => 'active',
        ]);

        $product = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Test Product',
            'slug' => Str::slug('Test Product-'.Str::random(4)),
            'price' => $price,
            'stock' => $stock,
            'type' => 'simple',
            'is_active' => true,
        ]);

        return ProductVariant::query()->create([
            'product_id' => $product->id,
            'sku' => Str::upper(Str::random(8)),
            'name' => 'Variant 1',
            'price' => $price,
            'stock' => $stock,
            'is_default' => true,
        ]);
    }

    private function createLocation(): array
    {
        $province = CambodiaProvince::query()->firstOrCreate(
            ['province_code' => '12'],
            ['province_en' => 'Phnom Penh', 'province_kh' => 'រាជធានីភ្នំពេញ', 'row_number' => 1]
        );

        $district = CambodiaDistrict::query()->firstOrCreate(
            ['district_code' => '1201'],
            [
                'province_id' => $province->id,
                'province_code' => $province->province_code,
                'district_en' => 'Chamkar Mon',
                'district_kh' => 'ចំការមន',
                'row_number' => 1,
            ]
        );

        $commune = CambodiaCommune::query()->firstOrCreate(
            ['commune_code' => '120101'],
            [
                'province_id' => $province->id,
                'district_id' => $district->id,
                'province_code' => $province->province_code,
                'district_code' => $district->district_code,
                'commune_en' => 'Tonle Bassac',
                'commune_kh' => 'ទន្លេបាសាក់',
                'row_number' => 1,
            ]
        );

        return [$province, $district, $commune];
    }

    public function test_out_of_stock_returns_validation_error(): void
    {
        $variant = $this->createVariant(price: 1000, stock: 0);
        $shippingFee = 300;
        $this->mockShippingFee($shippingFee);
        [$province, $district, $commune] = $this->createLocation();

        $payload = $this->createPayload(
            variant: $variant,
            quantity: 1,
            shippingFee: $shippingFee,
            paymentMethod: 'cod',
            province: $province,
            district: $district,
            commune: $commune
        );

        $this->postJson('/api/orders', $payload)->assertStatus(422);
    }

    public function test_snapshot_address_includes_names(): void
    {
        $variant = $this->createVariant(price: 1000, stock: 2);
        $shippingFee = 350;
        $this->mockShippingFee($shippingFee);
        [$province, $district, $commune] = $this->createLocation();

        $payload = $this->createPayload(
            variant: $variant,
            quantity: 1,
            shippingFee: $shippingFee,
            paymentMethod: 'cod',
            province: $province,
            district: $district,
            commune: $commune
        );

        $response = $this->postJson('/api/orders', $payload)->assertStatus(201);
        $checkoutId = $response->json('checkout_id');
        $sellerOrderId = SellerOrder::query()->where('checkout_id', $checkoutId)->value('id');

        $this->assertDatabaseHas('checkout_addresses', [
            'checkout_id' => $checkoutId,
            'province_id' => $province->id,
            'province_name' => $province->province_en,
            'district_id' => $district->id,
            'district_name' => $district->district_en,
            'commune_id' => $commune->id,
            'commune_name' => $commune->commune_en,
            'address_line' => 'House 123',
        ]);
    }

    public function test_checkout_show_returns_checkout_summary(): void
    {
        $variant = $this->createVariant(price: 1000, stock: 2);
        $shippingFee = 350;
        $this->mockShippingFee($shippingFee);
        [$province, $district, $commune] = $this->createLocation();

        $payload = $this->createPayload(
            variant: $variant,
            quantity: 1,
            shippingFee: $shippingFee,
            paymentMethod: 'cod',
            province: $province,
            district: $district,
            commune: $commune
        );

        $response = $this->postJson('/api/orders', $payload)->assertStatus(201);
        $checkoutNumber = $response->json('checkout_number');
        $this->assertNotEmpty($checkoutNumber);

        $checkoutResponse = $this->getJson("/api/checkouts/{$checkoutNumber}")
            ->assertOk()
            ->assertJsonPath('checkout_number', $checkoutNumber)
            ->assertJsonPath('pricing.subtotal', 1000)
            ->assertJsonPath('pricing.shipping_total', $shippingFee);

        $sellerOrderNumber = $checkoutResponse->json('seller_orders.0.sellerOrderNumber');
        $this->assertNotEmpty($sellerOrderNumber);
        $this->assertDatabaseHas('seller_orders', [
            'seller_order_number' => $sellerOrderNumber,
        ]);
    }

    public function test_variant_price_change_returns_price_changed(): void
    {
        $variant = $this->createVariant(price: 1500, stock: 5);
        $shippingFee = 300;
        $this->mockShippingFee($shippingFee);
        [$province, $district, $commune] = $this->createLocation();

        $grandTotal = 1000 + $shippingFee;

        $staleChecksum = $this->generatePriceChecksum(
            1000,
            $shippingFee,
            0,
            $grandTotal,
            config('currency.base', 'USD')
        );

        $payload = $this->createPayload(
            variant: $variant,
            quantity: 1,
            shippingFee: $shippingFee,
            paymentMethod: 'cod',
            province: $province,
            district: $district,
            commune: $commune,
            overrides: [
                'price_checksum' => $staleChecksum,
            ]
        );

        $this->postJson('/api/orders', $payload)
            ->assertStatus(409)
            ->assertJson([
                'code' => 'PRICE_CHANGED',
            ]);
    }

    private function generatePriceChecksum(
        int $itemsSubtotal,
        int $shippingFee,
        int $discountTotal,
        int $grandTotal,
        string $currency
    ): string {
        return PriceChecksum::hash(
            $itemsSubtotal,
            $shippingFee,
            $discountTotal,
            $grandTotal,
            $currency
        );
    }

    private function expectedPaymentProvider(string $method): string
    {
        return $method === 'cod' ? 'cod' : 'viettel_emoney';
    }
}
