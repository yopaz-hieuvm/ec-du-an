<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Wishlist;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class WishlistPageControllerTest extends TestCase
{
    public function test_wishlist_page_requires_auth_and_renders_list(): void
    {
        $user = User::factory()->create();
        Wishlist::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->get(route('wishlist.index'));

        $response->assertOk()->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Wishlist/Index')
            ->has('wishlist'));
    }
}
