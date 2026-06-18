<?php

namespace App\Http\Controllers;

use App\Support\CurrencyContextResolver;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CurrencyController extends Controller
{
    /**
     * Persist the preferred currency to the cookie.
     */
    public function update(Request $request, CurrencyContextResolver $resolver)
    {
        $available = $resolver->availableCurrencies();

        $validated = $request->validate([
            'currency' => ['required', 'string', 'size:3', Rule::in($available)],
        ]);

        $currency = strtoupper($validated['currency']);

        return response()
            ->noContent()
            ->withCookie(
                cookie(
                    name: 'display_currency',
                    value: $currency,
                    minutes: 60 * 24 * 30,
                    path: '/',
                    secure: app()->environment('production'),
                    httpOnly: false,
                    sameSite: 'lax'
                )
            );
    }
}
