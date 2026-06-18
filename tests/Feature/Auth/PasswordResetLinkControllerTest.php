<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PasswordResetLinkControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_password_reset_request_page_renders(): void
    {
        $this->get(route('password.request'))->assertOk();
    }

    public function test_password_reset_email_submission_redirects(): void
    {
        $user = User::factory()->create();

        $this->post(route('password.email'), ['email' => $user->email])->assertStatus(302);
    }
}
