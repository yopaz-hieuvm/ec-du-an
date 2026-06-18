<?php

namespace App\Providers;

use App\Support\CurrencyContext;
use App\Support\CurrencyContextResolver;
use Illuminate\Http\Request;
use Illuminate\Support\ServiceProvider;

class CurrencyServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(config_path('currency.php'), 'currency');

        $this->app->singleton(CurrencyContextResolver::class, function () {
            $supported = collect(config('currency.supported', []))
                ->filter()
                ->map(fn (string $code) => strtoupper($code))
                ->push(strtoupper(config('currency.base', 'USD')))
                ->values()
                ->all();

            $default = strtoupper(config('currency.default', config('currency.base', 'USD')));

            return new CurrencyContextResolver($supported, $default);
        });

        $this->app->scoped(CurrencyContext::class, function ($app) {
            /** @var CurrencyContextResolver $resolver */
            $resolver = $app->make(CurrencyContextResolver::class);

            $request = $app->bound('request') ? $app->make('request') : Request::create('/');

            return $resolver->resolve($request);
        });
    }
}
