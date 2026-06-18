<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SetLocaleFromSession
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next)
    {
        $sessionKey = config('localization.session_key', 'locale');
        $supported = config('localization.supported', []);
        $default = config('localization.default', config('app.locale'));

        if (! in_array($default, $supported, true)) {
            $default = $supported[0] ?? $default;
        }

        if (! $request->hasSession()) {
            app()->setLocale($default);
            $request->setLocale($default);

            return $next($request);
        }

        $sessionLocale = $request->session()->get($sessionKey, $default);
        $locale = in_array($sessionLocale, $supported, true) ? $sessionLocale : $default;

        app()->setLocale($locale);
        $request->setLocale($locale);

        return $next($request);
    }
}
