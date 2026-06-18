<?php

namespace Tests\Support\Middleware;

use Closure;
use Illuminate\Contracts\Session\Session as SessionContract;
use Illuminate\Http\Request;

class EnsureSessionOnRequest
{
    /**
     * Attach the session store to the incoming request if missing.
     */
    public function handle(Request $request, Closure $next)
    {
        if (! $request->hasSession()) {
            /** @var SessionContract $session */
            $session = app(SessionContract::class);

            if (! $session->isStarted()) {
                $session->start();
            }

            $request->setLaravelSession($session);
        }

        return $next($request);
    }
}
