<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\TranslationRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TranslationController extends Controller
{
    /**
     * Return translations for the given locale.
     */
    public function show(Request $request, string $locale, TranslationRepository $translations): JsonResponse
    {
        $supportedLocales = config('localization.supported', []);
        $defaultLocale = config('localization.default', config('app.locale'));

        $normalizedLocale = in_array($locale, $supportedLocales, true)
            ? $locale
            : $defaultLocale;

        $payload = $translations->forLocale($normalizedLocale);

        return response()->json([
            'locale' => $normalizedLocale,
            'namespace' => 'common',
            'translations' => $payload,
        ]);
    }
}
