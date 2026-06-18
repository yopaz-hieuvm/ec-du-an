<?php

namespace App\Http\Middleware;

use App\Http\Resources\MenuCategoryResource;
use App\Models\Category;
use App\Models\Notification;
use App\Support\CurrencyContext;
use App\Support\ExchangeRateProvider;
use App\Support\TranslationRepository;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $baseCurrency = strtoupper(config('currency.base', 'USD'));
        $defaultCurrency = strtoupper(config('currency.default', $baseCurrency));

        $currencyContext = app()->bound(CurrencyContext::class)
            ? app(CurrencyContext::class)
            : new CurrencyContext($defaultCurrency);
        $currencyRates = ExchangeRateProvider::rates($baseCurrency);

        return [
            ...parent::share($request),
            'app' => [
                'locale' => app()->getLocale(),
                'supportedLocales' => config('localization.supported', []),
            ],
            'auth' => [
                'user' => $request->user(),
            ],
            'currency' => strtolower($currencyContext->displayCurrency),
            'currencyRates' => $currencyRates,
            'categories' => fn () => $this->sharedCategories(
                $request->getLocale() ?? app()->getLocale()
            ),
            'notificationsCount' => fn () => $this->unreadNotificationsCount($request),
            'translations' => fn () => $this->translationsForRequest($request),
        ];
    }

    /**
     * Provide a lightweight collection of active root categories.
     *
     * @return array<int, array<string, mixed>>
     */
    private function sharedCategories(string $locale): array
    {
        $resolvedLocale = $this->resolveLocale($locale);
        $cacheKey = sprintf('header.categories.%s', $resolvedLocale);

        return Cache::remember(
            $cacheKey,
            now()->addDay(),
            function () use ($resolvedLocale) {
                $previousLocale = app()->getLocale();
                app()->setLocale($resolvedLocale);

                try {
                    $categories = Category::query()
                        ->where('is_active', true)
                        ->roots()
                        ->defaultOrder()
                        ->with([
                            'children' => function (HasMany $query) {
                                $query->where('is_active', true)
                                    ->defaultOrder()
                                    ->with([
                                        'children' => function (HasMany $query) {
                                            $query->where('is_active', true)
                                                ->defaultOrder();
                                        },
                                    ]);
                            },
                        ])
                        ->get();

                    return MenuCategoryResource::collection($categories)->resolve();
                } finally {
                    app()->setLocale($previousLocale);
                }
            }
        );
    }

    private function unreadNotificationsCount(Request $request): int
    {
        $userId = $request->user()?->getAuthIdentifier();

        if (! $userId) {
            return 0;
        }

        return Notification::query()
            ->where('user_id', $userId)
            ->where('is_read', false)
            ->count();
    }

    /**
     * Build the featured content block attached to each menu category.
     *
     * @return array<string, mixed>
     */
    private function buildFeaturedContent(Category $category, array $products): array
    {
        return [
            'title' => 'Feature products',
            'products' => $products,
        ];
    }

    /**
     * Fetch translations for the current locale.
     *
     * @return array<string, mixed>
     */
    private function translationsForRequest(Request $request): array
    {
        return app(TranslationRepository::class)->forLocale(
            $this->resolveLocale($request->getLocale() ?? app()->getLocale())
        );
    }

    private function resolveLocale(?string $locale): string
    {
        $supportedLocales = config('localization.supported', []);
        $defaultLocale = config('localization.default', config('app.locale'));

        if (! in_array($defaultLocale, $supportedLocales, true)) {
            $defaultLocale = $supportedLocales[0] ?? $defaultLocale;
        }

        if ($locale && in_array($locale, $supportedLocales, true)) {
            return $locale;
        }

        return $defaultLocale;
    }
}
