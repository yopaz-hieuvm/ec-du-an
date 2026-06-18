<?php

namespace App\Providers;

use App\Services\Shipping\FakeCarrierAdapter;
use App\Services\Shipping\ShippingProviderInterface;
use App\Services\Shipping\ShippingService;
use App\Services\Shipping\ViettelPostAdapter;
use Illuminate\Support\ServiceProvider;
use InvalidArgumentException;

class ShippingServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(config_path('shipping.php'), 'shipping');

        $this->app->singleton(ShippingProviderInterface::class, function () {
            $providerKey = config('shipping.provider', 'fake');

            return $this->resolveProvider($providerKey);
        });

        $this->app->singleton(ShippingService::class, function ($app) {
            $providerKey = config('shipping.provider', 'fake');

            return new ShippingService($app->make(ShippingProviderInterface::class), $providerKey);
        });
    }

    private function resolveProvider(string $providerKey): ShippingProviderInterface
    {
        return match ($providerKey) {
            'fake' => new FakeCarrierAdapter,
            'viettelpost' => new ViettelPostAdapter,
            default => throw new InvalidArgumentException("Unsupported shipping provider [{$providerKey}]"),
        };
    }
}
