<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\DraftCheckout;
use App\Models\DraftCheckoutItem;
use App\Models\DraftCheckoutToken;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\CartResolver;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DraftCheckoutController extends Controller
{
    public function __construct(private readonly CartResolver $cartResolver) {}

    /**
     * Build a draft checkout from selected cart items.
     */
    public function createFromCart(Request $request): JsonResponse
    {
        $cart = $this->cartResolver->find($request);

        if (! $cart) {
            return response()->json(['message' => 'Cart not found.'], 404);
        }

        $items = $cart->items()
            ->where('is_selected', true)
            ->with(['variant.product.seller'])
            ->get();

        if ($items->isEmpty()) {
            return response()->json(['message' => 'No selected items in cart.'], 422);
        }

        $this->validateCartItems($items);

        $expiresAt = now()->addHour();

        return DB::transaction(function () use ($cart, $items, $expiresAt) {
            $draft = DraftCheckout::query()->create([
                'draft_type' => 'cart',
                'user_id' => $cart->user_id,
                'status' => 'active',
                'expires_at' => $expiresAt,
            ]);

            $this->createDraftItems($draft, $items);

            $token = DraftCheckoutToken::query()->create([
                'draft_checkout_id' => $draft->id,
                'token' => Str::uuid()->toString(),
                'expires_at' => $expiresAt,
            ]);

            $draft->forceFill(['token' => $token->token])->save();

            return response()->json([
                'draft_checkout_id' => $draft->id,
                'token' => $token->token,
                'expires_at' => $token->expires_at,
            ], 201);
        });
    }

    /**
     * Create a draft checkout for a single buy-now item.
     */
    public function createBuyNow(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_id' => ['nullable', 'integer'],
            'product_variant_id' => ['nullable', 'integer'],
            'quantity' => ['required', 'integer', 'min:1'],
        ]);

        $variant = $this->resolveVariant($data);
        $quantity = (int) $data['quantity'];

        $this->assertPurchasable($variant, $quantity);

        $expiresAt = now()->addHour();

        return DB::transaction(function () use ($variant, $quantity, $expiresAt) {
            $draft = DraftCheckout::query()->create([
                'draft_type' => 'instant',
                'user_id' => auth()->id(),
                'status' => 'active',
                'expires_at' => $expiresAt,
            ]);

            $this->createDraftItems($draft, collect([
                new CartItem([
                    'product_id' => $variant->product_id,
                    'product_variant_id' => $variant->id,
                    'quantity' => $quantity,
                    'is_selected' => true,
                ]),
            ]));

            $token = DraftCheckoutToken::query()->create([
                'draft_checkout_id' => $draft->id,
                'token' => Str::uuid()->toString(),
                'expires_at' => $expiresAt,
            ]);

            $draft->forceFill(['token' => $token->token])->save();

            return response()->json([
                'draft_checkout_id' => $draft->id,
                'token' => $token->token,
                'expires_at' => $token->expires_at,
            ], 201);
        });
    }

    /**
     * Show a draft checkout by token.
     */
    public function show(string $token): JsonResponse
    {
        $draftToken = DraftCheckoutToken::query()
            ->where('token', $token)
            ->with('draftCheckout.items')
            ->first();

        if (! $draftToken || $this->isTokenExpired($draftToken)) {
            return response()->json(['message' => 'Draft checkout not found or expired.'], 404);
        }

        $draft = $draftToken->draftCheckout;

        if ($draft->status !== 'active') {
            return response()->json(['message' => 'Draft checkout is not active.'], 410);
        }

        $items = $draft->items;
        $subtotal = $items->sum('line_total');
        $displayCurrency = app()->bound(\App\Support\CurrencyContext::class)
            ? app(\App\Support\CurrencyContext::class)->displayCurrency
            : strtoupper(config('currency.default', config('currency.base', 'USD')));

        return response()->json([
            'id' => $draft->id,
            'token' => $draftToken->token,
            'expires_at' => $draftToken->expires_at,
            'status' => $draft->status,
            'currency' => $displayCurrency,
            'items' => $items->map(fn (DraftCheckoutItem $item) => [
                'product_id' => $item->product_id,
                'cart_item_id' => $item->cart_item_id,
                'variant_id' => $item->variant_id,
                'seller_id' => $item->seller_id,
                'qty' => $item->qty,
                'unit_price' => $item->unit_price,
                'discount_amount' => $item->discount_amount,
                'line_total' => $item->line_total,
                'product_snapshot' => $item->product_snapshot,
            ])->values(),
            'totals' => [
                'items_subtotal' => $subtotal,
                'grand_total' => $subtotal,
            ],
        ]);
    }

    /**
     * Cancel a draft checkout by token.
     */
    public function cancel(string $token): JsonResponse
    {
        $draftToken = DraftCheckoutToken::query()
            ->where('token', $token)
            ->with('draftCheckout')
            ->first();

        if (! $draftToken) {
            return response()->json(['message' => 'Draft checkout not found.'], 404);
        }

        $draft = $draftToken->draftCheckout;

        DB::transaction(function () use ($draftToken, $draft) {
            $draft->forceFill(['status' => 'expired'])->save();
            $draftToken->forceFill(['used_at' => now()])->save();
        });

        return response()->noContent();
    }

    private function validateCartItems($items): void
    {
        foreach ($items as $item) {
            $variant = $item->variant;
            $quantity = (int) $item->quantity;
            $this->assertPurchasable($variant, $quantity);
        }
    }

    private function assertPurchasable(?ProductVariant $variant, int $quantity): void
    {
        abort_unless($variant, 422, 'Variant not found.');
        abort_unless(
            $variant->stock === null || $variant->stock >= $quantity,
            422,
            $this->outOfStockMessage()
        );
    }

    private function outOfStockMessage(): string
    {
        if (app()->getLocale() === 'km-KH') {
            return 'ទំនិញមួយចំនួនអស់ពីស្តុកហើយ។ សូមលុបពួកវាចេញ ដើម្បីបន្តការទូទាត់ប្រាក់។';
        }

        return 'Some items are out of stock. Please remove them to checkout.';
    }

    private function createDraftItems(DraftCheckout $draft, $items): void
    {
        foreach ($items as $item) {
            $variant = $item->variant ?? ProductVariant::query()->with('product.seller')->find($item->product_variant_id);
            $product = $variant?->product ?? ($variant ? Product::with('seller')->find($variant->product_id) : null);
            $seller = $product?->seller;

            $unitPrice = (int) ($variant?->final_price ?? $variant?->price ?? 0);
            $discount = 0;
            $quantity = (int) ($item->quantity ?? $item->qty ?? 1);
            $lineTotal = max(0, $unitPrice * $quantity - $discount);

            DraftCheckoutItem::query()->create([
                'draft_checkout_id' => $draft->id,
                'cart_item_id' => $item->id,
                'product_id' => $product?->id,
                'variant_id' => $variant?->id,
                'seller_id' => $product?->seller_id,
                'qty' => $quantity,
                'unit_price' => $unitPrice,
                'discount_amount' => $discount,
                'line_total' => $lineTotal,
                'product_snapshot' => [
                    'product' => [
                        'id' => $product?->id,
                        'name' => $product?->name,
                        'image_url' => $product?->image_url,
                        'seller_name' => $seller?->name ?? $seller?->shop_name,
                    ],
                    'variant' => [
                        'id' => $variant?->id,
                        'name' => $variant?->name,
                        'sku' => $variant?->sku,
                        'image_url' => $variant?->image_url,
                    ],
                    'seller' => [
                        'id' => $seller?->id,
                        'name' => $seller?->name ?? $seller?->shop_name,
                        'image_url' => $seller?->image_url,
                        'rate' => $seller?->rate,
                        'reviews_count' => $seller?->reviews_count,
                    ],
                ],
            ]);
        }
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

    private function resolveVariant(array $data): ProductVariant
    {
        if (! empty($data['product_variant_id'])) {
            return ProductVariant::query()->with('product')->findOrFail($data['product_variant_id']);
        }

        if (! empty($data['product_id'])) {
            $product = Product::query()->findOrFail($data['product_id']);

            return $product->defaultVariant ?? $product->variants()->firstOrFail();
        }

        abort(422, 'product_id or product_variant_id is required.');
    }
}
