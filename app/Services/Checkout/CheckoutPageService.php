<?php

namespace App\Services\Checkout;

use App\Http\Resources\DraftCheckoutResource;
use App\Models\Checkout;
use App\Models\DraftCheckoutToken;
use App\Models\User;
use App\Services\CambodiaLocationService;
use App\Services\Shipping\ShippingLocationService;
use App\Support\ImageUrl;
use App\Support\MoneyFormatter;
use Illuminate\Http\Request;

class CheckoutPageService
{
    public function __construct(private readonly ShippingLocationService $shippingLocationService)
    {
    }

    /**
     * Build the Inertia props for the checkout page.
     *
     * @return array<string, mixed>
     */
    public function buildCheckoutPagePayload(Request $request): array
    {
        $draftToken = $request->query('draft_token');
        $draft = $this->resolveDraftCheckout($draftToken);

        return [
            'provinces' => $this->shippingLocationService->getProvince(['countryCode' => 'KH', 'locale' => 'en']),
            'draftCheckout' => $draft ? new DraftCheckoutResource($draft) : null,
            'savedAddresses' => $this->resolveUserAddresses($request->user()),
        ];
    }

    public function findCheckoutByNumber(string $checkoutNumber): Checkout
    {
        return Checkout::query()
            ->where('checkout_number', $checkoutNumber)
            ->with([
                'sellerOrders.items.seller',
                'sellerOrders.seller',
                'address',
                'payments',
                'user',
            ])
            ->firstOrFail();
    }

    private function resolveDraftCheckout(?string $token): ?\App\Models\DraftCheckout
    {
        if (!$token) {
            return null;
        }

        $draftToken = DraftCheckoutToken::query()
            ->where('token', $token)
            ->with('draftCheckout.items')
            ->first();

        if (!$draftToken || $this->isTokenExpired($draftToken)) {
            return null;
        }

        $draft = $draftToken->draftCheckout;

        if (!$draft || $draft->status !== 'active') {
            return null;
        }

        $currency = app()->bound(\App\Support\CurrencyContext::class)
            ? app(\App\Support\CurrencyContext::class)->displayCurrency
            : strtoupper(config('currency.default', config('currency.base', 'USD')));
        $items = $draft->items ?? collect();
        $sellers = [];

        foreach ($items as $item) {
            $snapshot = $item->product_snapshot ?? [];
            $productSnapshot = $snapshot['product'] ?? [];
            $variantSnapshot = $snapshot['variant'] ?? [];
            $sellerSnapshot = $snapshot['seller'] ?? [];

            $sellerId = $item->seller_id ?? $sellerSnapshot['id'] ?? 'metmall';
            $sellerName = $sellerSnapshot['name'] ?? $productSnapshot['seller_name'] ?? 'Metmall';
            $sellerLogoPath = $sellerSnapshot['image_url'] ?? null;
            $sellerLogo = ImageUrl::from($sellerLogoPath, 's3');
            $sellerRating = $sellerSnapshot['rate'] ?? null;
            $sellerReviewsCount = $sellerSnapshot['reviews_count'] ?? null;

            if (!isset($sellers[$sellerId])) {
                $sellers[$sellerId] = [
                    'id' => $sellerId,
                    'name' => $sellerName,
                    'logo' => $sellerLogo,
                    'avatar' => $sellerLogo,
                    'rating' => $sellerRating,
                    'rate' => $sellerRating,
                    'reviews_count' => $sellerReviewsCount,
                    'items' => [],
                ];
            }

            $imagePath = $variantSnapshot['image_url'] ?? $productSnapshot['image_url'] ?? null;
            $imageUrl = ImageUrl::from($imagePath, 's3');

            $sellers[$sellerId]['items'][] = [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'variant_id' => $item->variant_id,
                'quantity' => (int) $item->qty,
                'unit_price' => (int) $item->unit_price,
                'unit_price_formatted' => MoneyFormatter::formatCurrency((int) $item->unit_price, $currency),
                'line_total' => (int) $item->line_total,
                'line_total_formatted' => MoneyFormatter::formatCurrency((int) $item->line_total, $currency),
                'product_name' => $productSnapshot['name'] ?? 'Product',
                'variant_name' => $variantSnapshot['name'] ?? null,
                'image' => $imageUrl,
            ];
        }

        $draft->setAttribute('sellers', array_values($sellers));
        $draft->setAttribute('token', $draftToken->token);
        $draft->setAttribute('expires_at', $draftToken->expires_at);

        return $draft;
    }

    private function isTokenExpired(DraftCheckoutToken $token): bool
    {
        if ($token->used_at) {
            return true;
        }

        if ($token->expires_at && $token->expires_at->isPast()) {
            return true;
        }

        return false;
    }

    private function resolveUserAddresses(?User $user): array
    {
        if (!$user) {
            return [];
        }

        return $user->addresses()
            ->orderByDesc('is_default')
            ->orderByDesc('updated_at')
            ->get()
            ->map(static function ($address) {
                return [
                    'id' => $address->id,
                    'label' => $address->label,
                    'contact_name' => $address->contact_name,
                    'phone' => $address->phone,
                    'phone_country_code' => $address->phone_country_code,
                    'email' => $address->email,
                    'province_id' => $address->province_id,
                    'province_code' => $address->province_code,
                    'province_name' => $address->province_name,
                    'district_id' => $address->district_id,
                    'district_code' => $address->district_code,
                    'district_name' => $address->district_name,
                    'commune_id' => $address->commune_id,
                    'commune_code' => $address->commune_code,
                    'commune_name' => $address->commune_name,
                    'address_line' => $address->address_line,
                    'country' => $address->country,
                    'is_default' => (bool) $address->is_default,
                ];
            })
            ->values()
            ->all();
    }
}
