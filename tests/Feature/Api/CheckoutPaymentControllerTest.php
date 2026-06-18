<?php

namespace Tests\Feature\Api;

use App\Models\Checkout;
use App\Models\Payment;
use App\Services\Payment\PaymentGateway;
use Illuminate\Support\Str;
use Mockery;
use Tests\TestCase;

class CheckoutPaymentControllerTest extends TestCase
{
    /** Kiểm tra tạo payment thành công và lưu transaction, không gọi gateway thật */
    public function test_create_payment_success(): void
    {
        $checkout = Checkout::query()->create([
            'checkout_number' => 'CHK'.Str::random(10),
            'status' => 'placed',
            'payment_status' => 'pending',
            'currency' => 'USD',
            'subtotal' => 1500,
            // 'tax_total' => 0,
            'discount_total' => 0,
            'shipping_total' => 0,
            'total' => 1500,
        ]);

        $mock = Mockery::mock(PaymentGateway::class);
        $this->app->instance(PaymentGateway::class, $mock);

        $payload = [
            'amount' => 1500,
            'checkout_id' => $checkout->id,
            'method' => 'khqr',
        ];

        $mock->shouldReceive('create')
            ->once()
            ->with('khqr', $payload)
            ->andReturn([
                'transaction_id' => 'TXN-'.Str::uuid(),
                'status' => 'qr',
            ]);

        $mock->shouldReceive('getProviderKey')
            ->andReturn('viettel_emoney');

        $response = $this->postJson('/api/payments', $payload);

        $response->assertOk()
            ->assertJson([
                'status' => 'qr',
            ]);

        $this->assertDatabaseHas('payments', [
            'checkout_id' => $payload['checkout_id'],
            'method' => 'khqr',
            'amount' => $payload['amount'],
        ]);
    }

    /** Kiểm tra validate thất bại khi thiếu amount hoặc method không hợp lệ */
    public function test_create_payment_validation_error(): void
    {
        $mock = Mockery::mock(PaymentGateway::class);
        $this->app->instance(PaymentGateway::class, $mock);

        $response = $this->postJson('/api/payments', [
            'checkout_id' => 999,
            'method' => 'INVALID',
        ]);

        $response->assertStatus(422);
    }

    /** Kiểm tra callback cập nhật trạng thái transaction */
    public function test_callback_updates_transaction_status(): void
    {
        $checkout = Checkout::query()->create([
            'checkout_number' => 'CHK'.Str::random(10),
            'status' => 'placed',
            'payment_status' => 'pending',
            'currency' => 'USD',
            'subtotal' => 2000,
            // 'tax_total' => 0,
            'discount_total' => 0,
            'shipping_total' => 0,
            'total' => 2000,
        ]);

        $transaction = Payment::query()->create([
            'provider' => 'viettel_emoney',
            'method' => 'emoney',
            'transaction_id' => 'TXN-CALLBACK',
            'checkout_id' => $checkout->id,
            'amount' => 2000,
            'status' => 'pending',
            'raw_request' => [],
            'raw_response' => [],
        ]);

        $mock = Mockery::mock(PaymentGateway::class);
        $this->app->instance(PaymentGateway::class, $mock);

        $callbackPayload = [
            'method' => 'emoney',
            'transaction_id' => $transaction->transaction_id,
        ];

        $mock->shouldReceive('callback')
            ->once()
            ->with('emoney', $callbackPayload)
            ->andReturn([
                'transaction_id' => $transaction->transaction_id,
                'status' => 'paid',
            ]);

        $response = $this->postJson('/api/payments/callback', $callbackPayload);

        $response->assertOk()
            ->assertJsonFragment(['message' => 'OK']);

        $this->assertDatabaseHas('payments', [
            'id' => $transaction->id,
            'status' => 'paid',
        ]);
    }

    /** Kiểm tra callback validate thất bại khi thiếu method */
    public function test_callback_validation_error(): void
    {
        $mock = Mockery::mock(PaymentGateway::class);
        $this->app->instance(PaymentGateway::class, $mock);

        $response = $this->postJson('/api/payments/callback', [
            'transaction_id' => 'TXN-NO-METHOD',
        ]);

        $response->assertStatus(422);
    }

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }
}
