<?php

namespace App\Http\Controllers;

use App\Http\Resources\CheckoutStatusResource;
use App\Http\Resources\DraftCheckoutResource;
use App\Services\Checkout\CheckoutPageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CheckoutPageService $checkoutPageService,
    ) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $payload = $this->checkoutPageService->buildCheckoutPagePayload($request);

        if ($this->shouldRedirectToCart($payload['draftCheckout'] ?? null)) {
            return redirect()->route('cart.index');
        }

        return Inertia::render('Checkout/Index', [
            ...$payload,
            'customerType' => $request->user() ? 'user' : 'guest',
            'defaultPaymentMethod' => 'cod',
        ]);
    }

    public function show(string $checkoutNumber): JsonResponse
    {
        $checkout = $this->checkoutPageService->findCheckoutByNumber($checkoutNumber);

        return (new CheckoutStatusResource($checkout))->response();
    }

    private function shouldRedirectToCart(?DraftCheckoutResource $draftResource): bool
    {
        if (! $draftResource instanceof DraftCheckoutResource) {
            return true;
        }

        $draftItems = $draftResource->resource?->items ?? collect();

        return $draftItems->isEmpty();
    }
}
