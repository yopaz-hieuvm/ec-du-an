<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Contracts\Session\Session as SessionContract;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Testing\Fluent\AssertableJson;
use Tests\Support\Middleware\EnsureSessionOnRequest;
use Tests\TestCase;

class AuthControllerTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        app('router')->pushMiddlewareToGroup('web', EnsureSessionOnRequest::class);
    }

    protected function createTestRequest($symfonyRequest)
    {
        $request = parent::createTestRequest($symfonyRequest);

        if (! $request->hasSession()) {
            /** @var SessionContract $session */
            $session = app(SessionContract::class);

            if (! $session->isStarted()) {
                $session->start();
            }

            $request->setLaravelSession($session);
        }

        return $request;
    }

    public function test_admin_login_returns_user_payload_when_credentials_are_valid(): void
    {
        $user = User::factory()->create([
            'email' => 'admin-login+'.Str::uuid().'@metmall.test',
            'password' => Hash::make('super-secret'),
        ]);

        $this->withSession([])
            ->postJson('/admin/login', [
                'email' => $user->email,
                'password' => 'super-secret',
            ])
            ->assertOk()
            ->assertJson(fn (AssertableJson $json) => $json
                ->where('message', 'Login successful')
                ->where('user.id', $user->id)
                ->where('user.email', $user->email)
                ->etc());
    }

    public function test_admin_login_rejects_invalid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'admin-login+'.Str::uuid().'@metmall.test',
            'password' => Hash::make('super-secret'),
        ]);

        $this->withSession([])
            ->postJson('/admin/login', [
                'email' => $user->email,
                'password' => 'wrong-password',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_admin_logout_clears_session_and_me_reflects_authentication_state(): void
    {
        $user = User::factory()->create([
            'email' => 'admin-login+'.Str::uuid().'@metmall.test',
            'password' => Hash::make('super-secret'),
        ]);

        $this->withSession([])
            ->postJson('/admin/login', [
                'email' => $user->email,
                'password' => 'super-secret',
            ])
            ->assertOk();

        $this->assertAuthenticatedAs($user);

        $this->withSession([])
            ->getJson('/admin/me')
            ->assertOk()
            ->assertJson(fn (AssertableJson $json) => $json
                ->where('id', $user->id)
                ->where('email', $user->email)
                ->etc());

        $this->withSession([])
            ->postJson('/admin/logout')
            ->assertOk()
            ->assertJson(['message' => 'Logout successful']);

        $this->assertGuest();
    }
}
