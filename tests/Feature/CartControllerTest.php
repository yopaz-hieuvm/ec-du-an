<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CartControllerTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('s3');
        $this->withMiddleware();
    }

    public function test_guest_can_fetch_empty_cart_and_receives_cookie(): void
    {
        $response = $this->getJson(route('api.cart.show'))
            ->assertSuccessful()
            ->assertJsonPath('items_flat', [])
            ->assertJsonPath('totals.subtotal', 0)
            ->assertJsonPath('totals.grand_total', 0)
            ->assertCookie('cart_token');

        $cookie = $response->getCookie('cart_token', decrypt: false);
        $this->assertNotNull($cookie);
        $this->assertTrue($cookie->isHttpOnly());
        $this->assertDatabaseHas('carts', ['token' => $cookie->getValue(), 'status' => 'open']);
    }

    public function test_guest_with_matching_cart_token_does_not_reset_cookie(): void
    {
        $initial = $this->getJson(route('api.cart.show'))
            ->assertSuccessful()
            ->assertCookie('cart_token');

        $token = $initial->getCookie('cart_token', decrypt: false)?->getValue();
        $this->assertNotNull($token);

        $this->withUnencryptedCookie('cart_token', $token)
            ->withCredentials()
            ->getJson(route('api.cart.show'))
            ->assertSuccessful()
            ->assertCookieMissing('cart_token');
    }

    public function test_authenticated_user_gets_personal_cart(): void
    {
        $user = User::factory()->create();
        $cart = Cart::factory()->create(['user_id' => $user->id]);
        $product = $this->createProduct();
        $variant = $this->createVariantForProduct($product, ['price' => 1500, 'is_default' => true]);
        $this->attachItem($cart, $variant, 2);

        $this->actingAs($user)
            ->getJson(route('api.cart.show'))
            ->assertSuccessful()
            ->assertJsonCount(1, 'items_flat')
            ->assertJsonPath('items_flat.0.variant_id', $variant->id)
            ->assertJsonPath('items_flat.0.quantity', 2)
            ->assertJsonPath('totals.grand_total', 3000);
    }

    public function test_add_to_cart_creates_item_and_tracks_totals(): void
    {
        $variant = ProductVariant::factory()->create(['price' => 2500]);

        $response = $this->postJson(route('api.cart.add', ['variant' => $variant]), ['quantity' => 2])
            ->assertSuccessful()
            ->assertJsonCount(1, 'items_flat')
            ->assertJsonPath('items_flat.0.quantity', 2);

        $finalPrice = (int) $variant->final_price;

        $this->assertJsonPathValueEquals($response, 'items_flat.0.line_total', 2 * $finalPrice);

        $cart = Cart::first();
        $this->assertNotNull($cart);
        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $cart->id,
            'product_variant_id' => $variant->id,
            'quantity' => 2,
        ]);

        $response->assertJsonPath('totals.grand_total', 2 * $finalPrice);

        $cookie = $response->getCookie('cart_token', decrypt: false);
        $this->assertNotNull($cookie);
        $this->assertSame($cart->token, $cookie->getValue());
    }

    public function test_add_to_cart_increments_existing_quantity(): void
    {
        $variant = ProductVariant::factory()->create(['price' => 1200]);

        $first = $this->postJson(route('api.cart.add', ['variant' => $variant]), ['quantity' => 1]);
        $existingCart = Cart::first();
        $this->assertNotNull($existingCart);

        $second = $this->withUnencryptedCookie('cart_token', $existingCart->token)
            ->withCredentials()
            ->postJson(route('api.cart.add', ['variant' => $variant]), ['quantity' => 2])
            ->assertSuccessful()
            ->assertJsonPath('items_flat.0.quantity', 3);

        $finalPrice = (int) $variant->final_price;
        $this->assertJsonPathValueEquals($second, 'items_flat.0.line_total', 3 * $finalPrice);

        $cart = Cart::where('token', $existingCart->token)->first();
        $this->assertNotNull($cart);
        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $cart->id,
            'product_variant_id' => $variant->id,
            'quantity' => 3,
        ]);
    }

    public function test_add_product_uses_default_variant(): void
    {
        $product = $this->createProduct();
        $defaultVariant = $this->createVariantForProduct($product, ['is_default' => true, 'price' => 1800]);
        $this->createVariantForProduct($product, ['is_default' => false]);

        $this->postJson(route('api.cart.add_product', ['product' => $product]), ['quantity' => 2])
            ->assertSuccessful()
            ->assertJsonPath('items_flat.0.variant_id', $defaultVariant->id)
            ->assertJsonPath('items_flat.0.quantity', 2);

        $this->assertDatabaseHas('cart_items', [
            'product_variant_id' => $defaultVariant->id,
            'quantity' => 2,
        ]);
    }

    public function test_add_product_falls_back_to_first_variant(): void
    {
        $product = $this->createProduct();
        $firstVariant = $this->createVariantForProduct($product, ['is_default' => false, 'price' => 2100]);
        $this->createVariantForProduct($product, ['is_default' => false, 'price' => 2300]);

        $this->postJson(route('api.cart.add_product', ['product' => $product]))
            ->assertSuccessful()
            ->assertJsonPath('items_flat.0.variant_id', $firstVariant->id);
    }

    public function test_add_product_without_variants_returns_error(): void
    {
        $product = $this->createProduct();

        $this->postJson(route('api.cart.add_product', ['product' => $product]))
            ->assertStatus(422)
            ->assertJsonPath('message', 'Product does not have an active variant.');
    }

    public function test_update_item_requires_matching_cart(): void
    {
        $cart = Cart::factory()->create();
        $item = $this->attachItem($cart, ProductVariant::factory()->create());
        $otherCart = Cart::factory()->create();

        $this->withUnencryptedCookie('cart_token', $otherCart->token)
            ->withCredentials()
            ->patchJson(route('api.cart.item.update', ['item' => $item]), ['quantity' => 2])
            ->assertStatus(404)
            ->assertJsonPath('message', 'Cart item not found.');
    }

    public function test_update_item_changes_quantity_and_totals(): void
    {
        $cart = Cart::factory()->create();
        $variant = ProductVariant::factory()->create(['price' => 1500]);
        $item = $this->attachItem($cart, $variant, 1);

        $this->withUnencryptedCookie('cart_token', $cart->token)
            ->withCredentials()
            ->patchJson(route('api.cart.item.update', ['item' => $item]), ['quantity' => 3])
            ->assertSuccessful()
            ->assertJsonPath('items_flat.0.quantity', 3)
            ->assertJsonPath('items_flat.0.line_total', 3 * 1500)
            ->assertJsonPath('totals.grand_total', 3 * 1500);

        $cart->refresh();
        $this->assertDatabaseHas('cart_items', [
            'id' => $item->id,
            'quantity' => 3,
        ]);
    }

    public function test_remove_item_requires_matching_cart(): void
    {
        $cart = Cart::factory()->create();
        $item = $this->attachItem($cart, ProductVariant::factory()->create());
        $otherCart = Cart::factory()->create();

        $this->withUnencryptedCookie('cart_token', $otherCart->token)
            ->withCredentials()
            ->deleteJson(route('api.cart.item.remove', ['item' => $item]))
            ->assertStatus(404)
            ->assertJsonPath('message', 'Cart item not found.');
    }

    public function test_remove_item_deletes_and_recalculates(): void
    {
        $cart = Cart::factory()->create();
        $variantOne = ProductVariant::factory()->create(['price' => 1200]);
        $variantTwo = ProductVariant::factory()->create(['price' => 1300]);

        $itemToRemove = $this->attachItem($cart, $variantOne, 1);
        $this->attachItem($cart, $variantTwo, 2);

        $response = $this->withUnencryptedCookie('cart_token', $cart->token)
            ->withCredentials()
            ->deleteJson(route('api.cart.item.remove', ['item' => $itemToRemove]))
            ->assertSuccessful()
            ->assertJsonCount(1, 'items_flat')
            ->assertJsonPath('totals.grand_total', 2 * 1300);

        $this->assertDatabaseMissing('cart_items', ['id' => $itemToRemove->id]);
        $cart->refresh();
        $response->assertJsonPath('items_flat.0.line_total', 2 * 1300);
    }

    public function test_clear_cart_returns_not_found_when_missing(): void
    {
        $this->withCookie('cart_token', 'missing-token')
            ->deleteJson(route('api.cart.clear'))
            ->assertStatus(404)
            ->assertJsonPath('message', 'Cart not found.');
    }

    public function test_clear_cart_deletes_all_items(): void
    {
        $cart = Cart::factory()->create();
        $this->attachItem($cart, ProductVariant::factory()->create(['price' => 1400]), 2);
        $this->attachItem($cart, ProductVariant::factory()->create(['price' => 900]), 1);

        $this->withUnencryptedCookie('cart_token', $cart->token)
            ->withCredentials()
            ->deleteJson(route('api.cart.clear'))
            ->assertSuccessful()
            ->assertJsonPath('items_flat', [])
            ->assertJsonPath('totals.grand_total', 0);

        $this->assertDatabaseMissing('cart_items', ['cart_id' => $cart->id]);
        $cart->refresh();
    }

    public function test_merge_cart_combines_items_and_removes_guest(): void
    {
        $user = User::factory()->create();
        $userCart = Cart::factory()->create(['user_id' => $user->id]);
        $existingVariant = ProductVariant::factory()->create(['price' => 1000]);
        $this->attachItem($userCart, $existingVariant, 2);

        $guestCart = Cart::factory()->create();
        $this->attachItem($guestCart, $existingVariant, 1);
        $newVariant = ProductVariant::factory()->create(['price' => 2000]);
        $this->attachItem($guestCart, $newVariant, 1);

        $response = $this->actingAs($user)
            ->withUnencryptedCookie('cart_token', $guestCart->token)
            ->withCredentials()
            ->postJson(route('api.cart.merge'))
            ->assertSuccessful()
            ->assertJsonCount(2, 'items_flat');

        $cookie = $response->getCookie('cart_token', decrypt: false);
        $this->assertNotNull($cookie);
        $this->assertSame($userCart->refresh()->token, $cookie->getValue());

        $this->assertDatabaseMissing('carts', ['id' => $guestCart->id]);
        $this->assertDatabaseMissing('cart_items', ['cart_id' => $guestCart->id]);
        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $userCart->id,
            'product_variant_id' => $existingVariant->id,
            'quantity' => 3,
        ]);
        $this->assertDatabaseHas('cart_items', [
            'cart_id' => $userCart->id,
            'product_variant_id' => $newVariant->id,
            'quantity' => 1,
        ]);
    }

    public function test_merge_cart_returns_user_cart_when_guest_empty(): void
    {
        $user = User::factory()->create();
        $userCart = Cart::factory()->create(['user_id' => $user->id]);
        $variant = ProductVariant::factory()->create(['price' => 1800]);
        $this->attachItem($userCart, $variant, 2);

        $this->actingAs($user)
            ->postJson(route('api.cart.merge'))
            ->assertSuccessful()
            ->assertJsonCount(1, 'items_flat')
            ->assertJsonPath('items_flat.0.quantity', 2)
            ->assertJsonPath('totals.grand_total', 2 * 1800);

        $this->assertDatabaseHas('carts', ['id' => $userCart->id]);
    }

    private function createProduct(array $attributes = []): Product
    {
        return Product::factory()->create($attributes);
    }

    private function createVariantForProduct(Product $product, array $attributes = []): ProductVariant
    {
        return ProductVariant::factory()->create(array_merge(['product_id' => $product->id], $attributes));
    }

    private function attachItem(Cart $cart, ProductVariant $variant, int $quantity = 1): CartItem
    {
        return CartItem::create([
            'cart_id' => $cart->id,
            'product_id' => $variant->product_id,
            'product_variant_id' => $variant->id,
            'quantity' => $quantity,
            'is_selected' => true,
        ]);
    }

    private function assertJsonPathValueEquals($response, string $path, int $value): void
    {
        $this->assertSame($value, $response->json($path));
    }
}
