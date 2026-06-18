<?php

namespace Tests\Feature;

use App\Models\DraftCheckout;
use App\Models\DraftCheckoutToken;
use Illuminate\Support\Str;
use Tests\TestCase;

class CheckoutControllerTest extends TestCase
{
    public function test_checkout_redirects_to_cart_when_draft_has_no_items(): void
    {
        $draft = DraftCheckout::query()->create([
            'draft_type' => 'cart',
            'status' => 'active',
            'expires_at' => now()->addHour(),
        ]);

        $token = DraftCheckoutToken::query()->create([
            'draft_checkout_id' => $draft->id,
            'token' => Str::uuid()->toString(),
            'expires_at' => now()->addHour(),
        ]);

        $this->get(route('checkout.index', ['draft_token' => $token->token]))
            ->assertRedirect(route('cart.index'));
    }
}
