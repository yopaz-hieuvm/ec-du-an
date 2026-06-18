<?php

namespace Tests\Unit\Shipping;

use App\Services\Shipping\ShippingProviderInterface;
use App\Services\Shipping\ShippingService;
use Tests\TestCase;

class ShippingServiceTest extends TestCase
{
    public function test_it_delegates_to_provider(): void
    {
        $provider = new class implements ShippingProviderInterface
        {
            public array $payloads = [];

            public function calcFee(array $payload): array
            {
                $this->payloads['calcFee'] = $payload;

                return ['fee' => 999];
            }

            public function createOrder(array $payload): array
            {
                $this->payloads['createOrder'] = $payload;

                return ['order_code' => 'CODE', 'status' => 'created'];
            }

            public function cancelOrder(string $orderCode): bool
            {
                $this->payloads['cancelOrder'] = $orderCode;

                return true;
            }

            public function tracking(string $orderCode): array
            {
                $this->payloads['tracking'] = $orderCode;

                return ['order_code' => $orderCode, 'status' => 'ok'];
            }

            public function getPrintLink(string $orderCode): string
            {
                $this->payloads['print'] = $orderCode;

                return 'print-'.$orderCode;
            }
        };

        $service = new ShippingService($provider, 'fake');

        $this->assertSame('fake', $service->getProviderKey());
        $this->assertSame(['fee' => 999], $service->calcFee(['weight' => 1]));
        $this->assertSame(['order_code' => 'CODE', 'status' => 'created'], $service->createOrder(['order' => true]));
        $this->assertTrue($service->cancelOrder('ABC'));
        $this->assertSame(['order_code' => 'XYZ', 'status' => 'ok'], $service->tracking('XYZ'));
        $this->assertSame('print-XYZ', $service->getPrintLink('XYZ'));
    }
}
