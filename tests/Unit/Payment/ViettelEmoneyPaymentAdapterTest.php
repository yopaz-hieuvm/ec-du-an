<?php

namespace Tests\Unit\Payment;

use App\Services\Payment\Adapters\ViettelEmoneyPaymentAdapter;
use App\Services\Payment\Methods\KHQRPaymentMethod;
use App\Services\Payment\Methods\WebOnlinePaymentMethod;
use Exception;
use Tests\TestCase;

class ViettelEmoneyPaymentAdapterTest extends TestCase
{
    public function test_returns_khqr_method(): void
    {
        $adapter = new ViettelEmoneyPaymentAdapter('https://api', 'pub', 'sec');
        $method = $adapter->method('khqr');

        $this->assertInstanceOf(KHQRPaymentMethod::class, $method);
    }

    public function test_returns_emoney_method(): void
    {
        $adapter = new ViettelEmoneyPaymentAdapter('https://api', 'pub', 'sec');
        $method = $adapter->method('emoney');

        $this->assertInstanceOf(WebOnlinePaymentMethod::class, $method);
    }

    public function test_throws_for_unsupported_method(): void
    {
        $adapter = new ViettelEmoneyPaymentAdapter;

        $this->expectException(Exception::class);
        $adapter->method('UNKNOWN');
    }
}
