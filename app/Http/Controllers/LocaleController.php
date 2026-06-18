<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LocaleController extends Controller
{
    /**
     * Persist the preferred locale to the user's session.
     */
    public function update(Request $request)
    {
        $supportedLocales = config('localization.supported', []);
        $sessionKey = config('localization.session_key', 'locale');
        $defaultLocale = config('localization.default', config('app.locale'));

        $validated = $request->validate([
            'locale' => ['required', 'string', Rule::in($supportedLocales)],
        ]);

        $locale = $validated['locale'] ?? $defaultLocale;

        $request->session()->put($sessionKey, $locale);
        app()->setLocale($locale);
        $request->setLocale($locale);

        return response()->noContent();
    }
}
