<?php

namespace Tests\Feature\Middleware;

use App\Http\Middleware\SetLocaleFromSession;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class SetLocaleFromSessionTest extends TestCase
{
    public function test_it_sets_default_locale_when_no_session_exists(): void
    {
        Config::set('localization.default', 'en-US');

        $request = Request::create('/');
        $middleware = new SetLocaleFromSession;

        $middleware->handle($request, function (Request $handledRequest) {
            $this->assertSame('en-US', app()->getLocale());
            $this->assertSame('en-US', $handledRequest->getLocale());

            return response()->noContent();
        });
    }

    public function test_it_uses_supported_locale_from_session(): void
    {
        $session = $this->app['session.store'];
        $session->start();
        $session->put('locale', 'km-KH');

        $request = Request::create('/');
        $request->setLaravelSession($session);

        $middleware = new SetLocaleFromSession;

        $middleware->handle($request, function (Request $handledRequest) {
            $this->assertSame('km-KH', app()->getLocale());
            $this->assertSame('km-KH', $handledRequest->getLocale());

            return response()->noContent();
        });
    }

    public function test_it_falls_back_to_default_for_unsupported_locale(): void
    {
        Config::set('localization.default', 'en-US');

        $session = $this->app['session.store'];
        $session->start();
        $session->put('locale', 'de-DE');

        $request = Request::create('/');
        $request->setLaravelSession($session);

        $middleware = new SetLocaleFromSession;

        $middleware->handle($request, function (Request $handledRequest) {
            $this->assertSame('en-US', app()->getLocale());
            $this->assertSame('en-US', $handledRequest->getLocale());

            return response()->noContent();
        });
    }
}
