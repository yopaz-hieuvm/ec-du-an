<?php

namespace App\Providers;

use App\Services\Payment\Adapters\ViettelEmoneyPaymentAdapter;
use App\Services\Payment\PaymentGateway;
use App\Services\Payment\PaymentProviderInterface;
use Illuminate\Support\ServiceProvider;

class PaymentServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(config_path('payment.php'), 'payment');

        $this->app->bind(PaymentProviderInterface::class, function () {
            $config = config('payment.providers.viettel_emoney', []);

            return new ViettelEmoneyPaymentAdapter(
                $config['api_url'] ?? null,
                $config['public_key'] ?? null,
                $config['secret_key'] ?? null,
            );
        });

        $this->app->singleton(PaymentGateway::class, function ($app) {
            $providerKey = 'viettel_emoney';

            return new PaymentGateway($app->make(PaymentProviderInterface::class), $providerKey);
        });
    }
}
