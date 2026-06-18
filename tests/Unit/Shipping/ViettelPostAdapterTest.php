<?php

namespace Tests\Unit\Shipping;

use App\Services\Shipping\ViettelPostAdapter;
use Carbon\Carbon;
use Tests\TestCase;

class ViettelPostAdapterTest extends TestCase
{
    public function test_calc_fee_returns_expected_structure(): void
    {
        $adapter = new ViettelPostAdapter;
        $result = $adapter->calcFee(['weight' => 1000]);

        $this->assertSame(15000, $result['fee']);
        $this->assertSame('ViettelPost Express', $result['service_name']);
        $this->assertSame('1-2 days', $result['estimated_time']);
    }

    public function test_create_order_uses_payload_fee_and_timestamped_code(): void
    {
        Carbon::setTestNow(Carbon::create(2025, 1, 1, 0, 0, 0, 'UTC'));
        $adapter = new ViettelPostAdapter;

        $result = $adapter->createOrder(['fee' => 12345]);

        $this->assertSame('created', $result['status']);
        $this->assertSame(12345, $result['fee']);
        $this->assertStringStartsWith('VT', $result['order_code']);
        $this->assertStringContainsString((string) Carbon::now()->timestamp, $result['order_code']);
    }

    public function test_cancel_order_returns_true(): void
    {
        $adapter = new ViettelPostAdapter;
        $this->assertTrue($adapter->cancelOrder('VT123'));
    }

    public function test_tracking_returns_history(): void
    {
        $adapter = new ViettelPostAdapter;
        $result = $adapter->tracking('VT123');

        $this->assertSame('VT123', $result['order_code']);
        $this->assertSame('pending_pickup', $result['status']);
        $this->assertNotEmpty($result['history']);
        $this->assertArrayHasKey('status', $result['history'][0]);
    }

    public function test_get_print_link_builds_url(): void
    {
        $adapter = new ViettelPostAdapter;
        $link = $adapter->getPrintLink('VT123');

        $this->assertSame('https://viettelpost.vn/orders/VT123/print', $link);
    }
}
