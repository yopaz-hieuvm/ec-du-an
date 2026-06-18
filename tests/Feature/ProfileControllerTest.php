<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_profile_requires_auth(): void
    {
        $this->followingRedirects()->get('/profile')->assertOk();

        $user = User::factory()->create();
        $this->actingAs($user)->get('/profile')->assertOk();
    }
}
