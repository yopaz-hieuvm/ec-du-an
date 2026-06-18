<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class PasswordConfirmationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Config::set('session.driver', 'array');
    }

    public function test_confirm_password_screen_can_be_rendered(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->withMiddleware()
            ->get('/confirm-password');

        // Test này cần session đang hoạt động để route xác thực password có thể đọc session guard
        $response->assertStatus(200);
    }

    public function test_password_can_be_confirmed(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->withMiddleware()
            ->post('/confirm-password', [
                'password' => 'password',
            ]);

        // Test này kiểm tra flow xác thực mật khẩu có session guard đúng nên cần middleware
        $response->assertRedirect();
        $response->assertSessionHasNoErrors();
    }

    public function test_password_is_not_confirmed_with_invalid_password(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->withMiddleware()
            ->post('/confirm-password', [
                'password' => 'wrong-password',
            ]);

        $response->assertSessionHasErrors();
    }
}
