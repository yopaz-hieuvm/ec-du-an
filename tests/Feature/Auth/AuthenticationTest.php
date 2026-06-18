<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Config::set('session.driver', 'array');
    }

    public function test_login_screen_can_be_rendered(): void
    {
        $response = $this->withMiddleware()
            ->get('/login');

        // Test này đảm bảo middleware session web được bật để trang /login đúng ngữ cảnh session
        $response->assertStatus(200);
    }

    public function test_users_can_authenticate_using_the_login_screen(): void
    {
        $user = User::factory()->create();

        $response = $this->withMiddleware()
            ->post('/login', [
                'email' => $user->email,
                'password' => 'password',
            ]);

        // Test này chạy flow web thực sự nên cần middleware để biết session sau khi login
        $this->assertAuthenticated();
        $response->assertRedirect(route('account.overview', absolute: false));
    }

    public function test_users_can_not_authenticate_with_invalid_password(): void
    {
        $user = User::factory()->create();

        // Test này đảm bảo lỗi xác thực vẫn xảy ra khi mật khẩu sai mặc dù middleware session đang bật
        $this->withMiddleware()
            ->post('/login', [
                'email' => $user->email,
                'password' => 'wrong-password',
            ]);

        $this->assertGuest();
    }

    public function test_users_can_logout(): void
    {
        $user = User::factory()->create();

        // Test này dùng middleware để đảm bảo session sau logout cũng được làm mới
        $response = $this->actingAs($user)
            ->withMiddleware()
            ->post('/logout');

        $this->assertGuest();
        $response->assertRedirect('/');
    }
}
