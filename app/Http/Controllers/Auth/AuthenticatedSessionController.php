<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    /**
     * Display the login view.
     */
    public function create(Request $request): Response
    {
        if ($request->query('redirect') === 'home') {
            $request->session()->put('url.intended', url('/'));
        } elseif (! $request->session()->has('url.intended')) {
            $previousUrl = url()->previous();
            $currentUrl = url()->current();
            $disallowedRoutes = array_filter([
                route('login', absolute: false),
                Route::has('register') ? route('register', absolute: false) : null,
                Route::has('password.request') ? route('password.request', absolute: false) : null,
            ]);

            $shouldStore = $previousUrl && $previousUrl !== $currentUrl;

            foreach ($disallowedRoutes as $routePath) {
                if (str_starts_with($previousUrl, url($routePath))) {
                    $shouldStore = false;
                    break;
                }
            }

            if ($shouldStore) {
                $request->session()->put('url.intended', $previousUrl);
            }
        }

        return Inertia::render('Auth/Login', [
            'canResetPassword' => Route::has('password.request'),
            'status' => session('status'),
        ]);
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        return redirect()->intended(route('account.overview', absolute: false));
    }

    /**
     * Destroy an authenticated session.
     */
    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        $response = redirect('/');

        foreach ($request->cookies->keys() as $cookie) {
            $response = $response->withCookie(Cookie::forget($cookie));
        }

        return $response;
    }
}
