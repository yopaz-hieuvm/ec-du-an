<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NewPasswordControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_reset_password_page_renders(): void
    {
        $this->get(route('password.reset', ['token' => 'dummy-token']))->assertOk();
    }
}
