<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\ProductVariant;
use App\Models\User;
use Tests\TestCase;

class DraftCheckoutControllerTest extends TestCase
{
    public function test_create_from_cart_generates_draft_and_token(): void
    {
        $user = User::factory()->create();
        $cart = Cart::factory()->create(['user_id' => $user->id]);

        $variant = ProductVariant::factory()->create();
        CartItem::query()->create([
            'cart_id' => $cart->id,
            'product_id' => $variant->product_id,
            'product_variant_id' => $variant->id,
            'quantity' => 1,
            'is_selected' => true,
        ]);

        $response = $this->actingAs($user)
            ->postJson(route('api.draft_checkouts.from_cart'))
            ->assertCreated()
            ->assertJsonStructure([
                'draft_checkout_id',
                'token',
                'expires_at',
            ]);

        $this->assertDatabaseHas('draft_checkouts', [
            'id' => $response->json('draft_checkout_id'),
            'status' => 'active',
        ]);
        $this->assertDatabaseHas('draft_checkout_tokens', [
            'token' => $response->json('token'),
        ]);
    }
}
