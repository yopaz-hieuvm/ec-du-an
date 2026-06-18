<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddToCartRequest;
use App\Http\Requests\RemoveCartItemsRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Http\Resources\CartResource;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\CartResolver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(private CartResolver $cartResolver) {}

    public function index(): Response
    {
        return Inertia::render('Cart/Index');
    }

    /**
     * Return the authenticated/guest cart payload.
     */
    public function getCart(Request $request): JsonResponse
    {
        $cart = $this->cartResolver->resolve($request);

        return $this->respondWithCart($cart, $request);
    }

    /**
     * Add a product variant to the cart, materializing the cart if needed.
     */
    public function addToCart(AddToCartRequest $request, ProductVariant $variant): JsonResponse
    {
        $variant->loadMissing('product');

        $cart = $this->cartResolver->resolve($request);
        $this->persistCartItem($cart, $variant, $request->quantity());

        return $this->finalizeCartAndRespond($cart, $request);
    }

    /**
     * Add a product's default variant to the cart.
     */
    public function addProduct(AddToCartRequest $request, Product $product): JsonResponse
    {
        $variant = $product->defaultVariant ?? $product->variants()->first();

        abort_unless($variant, 422, 'Product does not have an active variant.');

        $variant->loadMissing('product');

        $cart = $this->cartResolver->resolve($request);
        $this->persistCartItem($cart, $variant, $request->quantity());

        return $this->finalizeCartAndRespond($cart, $request);
    }

    /**
     * Update an existing cart item quantity.
     */
    public function updateItem(UpdateCartItemRequest $request, CartItem $item): JsonResponse
    {
        $cart = $this->cartResolver->find($request);

        abort_unless($cart && $item->cart_id === $cart->id, 404, 'Cart item not found.');

        $quantity = $request->quantity();
        $payload = ['quantity' => $quantity];

        if ($request->selected() !== null) {
            $payload['is_selected'] = $request->selected();
        }

        $item->update($payload);

        return $this->finalizeCartAndRespond($cart, $request);
    }

    /**
     * Remove a cart item.
     */
    public function removeItem(Request $request, CartItem $item): JsonResponse
    {
        $cart = $this->cartResolver->find($request);

        abort_unless($cart && $item->cart_id === $cart->id, 404, 'Cart item not found.');

        $item->delete();

        return $this->finalizeCartAndRespond($cart, $request);
    }

    /**
     * Remove multiple cart items in a single request.
     */
    public function removeItems(RemoveCartItemsRequest $request): JsonResponse
    {
        $cart = $this->cartResolver->find($request);

        abort_unless($cart, 404, 'Cart not found.');

        $ids = collect($request->validated()['ids'] ?? [])
            ->map(fn ($id) => (int) $id)
            ->filter()
            ->unique()
            ->values()
            ->all();

        if (! empty($ids)) {
            $cart->items()->whereIn('id', $ids)->delete();
        }

        return $this->finalizeCartAndRespond($cart, $request);
    }

    /**
     * Build the cart response, injecting the cart cookie when needed.
     */
    private function respondWithCart(Cart $cart, Request $request): JsonResponse
    {
        $cart->loadMissing([
            'items.variant.product.seller',
            'items.variant.attributeValues.productAttribute',
            'items.product',
        ]);

        $response = (new CartResource($cart))->response();

        if ($request->cookie('cart_token') !== $cart->token) {
            $response->withCookie(
                cookie(
                    name: 'cart_token',
                    value: $cart->token,
                    minutes: 60 * 24 * 30,
                    path: '/',
                    domain: config('session.domain'),
                    secure: (bool) config('session.secure', false),
                    httpOnly: true,
                    raw: false,
                    sameSite: config('session.same_site', 'lax')
                )
            );
        }

        return $response;
    }

    /**
     * Recalculate totals, load relationships, and respond.
     */
    private function finalizeCartAndRespond(Cart $cart, Request $request): JsonResponse
    {
        $cart->loadMissing([
            'items.variant.product.seller',
            'items.variant.attributeValues.productAttribute',
            'items.product',
        ]);

        return $this->respondWithCart($cart, $request);
    }

    /**
     * Clear all items from the cart.
     */
    public function clearCart(Request $request): JsonResponse
    {
        $cart = $this->cartResolver->find($request);

        abort_unless($cart, 404, 'Cart not found.');

        $cart->items()->delete();

        return $this->finalizeCartAndRespond($cart, $request);
    }

    /**
     * Merge guest cart into authenticated user's cart.
     */
    public function mergeCart(Request $request): JsonResponse
    {
        $guestCart = $this->cartResolver->find($request, forceGuest: true);
        $userCart = $this->cartResolver->resolve($request, forceUser: true);

        abort_unless($userCart, 404, 'User cart not found.');

        if (! $guestCart || $guestCart->items->isEmpty()) {
            return $this->finalizeCartAndRespond($userCart, $request);
        }

        foreach ($guestCart->items as $guestItem) {
            $item = $userCart->items()
                ->where('product_variant_id', $guestItem->product_variant_id)
                ->first();

            if ($item) {
                $item->quantity += $guestItem->quantity;
                $item->save();
            } else {
                $userCart->items()->create([
                    'product_id' => $guestItem->product_id,
                    'product_variant_id' => $guestItem->product_variant_id,
                    'quantity' => $guestItem->quantity,
                    'is_selected' => $guestItem->is_selected,
                ]);
            }
        }

        // Remove guest cart
        $guestCart->items()->delete();
        $guestCart->delete();

        return $this->finalizeCartAndRespond($userCart, $request);
    }

    /**
     * Upsert a cart item record for the given variant.
     */
    private function persistCartItem(Cart $cart, ProductVariant $variant, int $quantity): void
    {
        $item = $cart->items()
            ->where('product_variant_id', $variant->id)
            ->first();

        if ($item) {
            $item->quantity += $quantity;
        } else {
            $item = $cart->items()->make([
                'product_id' => $variant->product?->id ?? $variant->product_id,
                'product_variant_id' => $variant->id,
                'quantity' => $quantity,
                'is_selected' => true,
            ]);
        }

        $item->save();
    }
}
