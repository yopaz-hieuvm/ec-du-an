<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\HandleCors;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        then: function () {
            $checkoutRoutes = require base_path('routes/checkout.php');

            Route::middleware('web')->group($checkoutRoutes['web']);

            Route::prefix('api')
                ->middleware('api')
                ->group($checkoutRoutes['api']);

            Route::prefix('api')
                ->middleware('api')
                ->group($checkoutRoutes['callback']);

            Route::middleware([HandleCors::class, 'api'])
                ->group(base_path('routes/admin.php'));

            Route::middleware('web')
                ->group(base_path('routes/fallback.php'));
        },
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\SetLocaleFromSession::class,
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ], replace: [
            \Illuminate\Cookie\Middleware\EncryptCookies::class => \App\Http\Middleware\EncryptCookies::class,
        ]);
        $middleware->api(append: [
            \App\Http\Middleware\SetLocaleFromSession::class,
        ]);

        // Always trust proxies and include the Forwarded header so HAProxy is supported.
        $middleware->trustProxies('*', Request::HEADER_FORWARDED
            | Request::HEADER_X_FORWARDED_FOR
            | Request::HEADER_X_FORWARDED_HOST
            | Request::HEADER_X_FORWARDED_PORT
            | Request::HEADER_X_FORWARDED_PROTO
            | Request::HEADER_X_FORWARDED_PREFIX
            | Request::HEADER_X_FORWARDED_AWS_ELB);

    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
