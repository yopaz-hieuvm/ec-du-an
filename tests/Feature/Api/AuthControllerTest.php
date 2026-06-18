<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Testing\Fluent\AssertableJson;
use Laravel\Sanctum\PersonalAccessToken;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthControllerTest extends TestCase
{
    public function test_api_login_returns_token_for_valid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'api-login-user+'.Str::uuid().'@metmall.test',
            'password' => 'super-secret',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'super-secret',
        ]);

        $response
            ->assertOk()
            ->assertJson(fn (AssertableJson $json) => $json
                ->has('user.id')
                ->where('user.email', $user->email)
                ->has('token')
                ->etc());
    }

    public function test_api_login_rejects_invalid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'api-login-user+'.Str::uuid().'@metmall.test',
            'password' => 'super-secret',
        ]);

        $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])
            ->assertStatus(422)
            ->assertJson(['message' => 'Invalid credentials']);
    }

    public function test_api_logout_deletes_token_and_me_returns_authenticated_user(): void
    {
        $user = User::factory()->create([
            'email' => 'api-login-user+'.Str::uuid().'@metmall.test',
            'password' => 'super-secret',
        ]);

        $loginResponse = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'super-secret',
        ]);

        $token = $loginResponse->json('token');
        [$tokenId] = explode('|', $token, 2);
        $tokenModel = PersonalAccessToken::find($tokenId);

        $headers = [
            'Authorization' => "Bearer {$token}",
        ];

        Sanctum::actingAs($user);

        if ($tokenModel) {
            $user->withAccessToken($tokenModel);
        }

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJson(fn (AssertableJson $json) => $json
                ->where('id', $user->id)
                ->where('email', $user->email)
                ->etc());
        $this->postJson('/api/logout', [], $headers)
            ->assertOk()
            ->assertJson(['message' => 'Logged out']);

        $this->assertNull(PersonalAccessToken::find($tokenId));
    }
}
