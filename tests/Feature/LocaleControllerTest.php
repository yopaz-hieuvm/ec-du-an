<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocaleControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withMiddleware();
        session()->flush();
    }

    public function test_update_sets_locale_in_session(): void
    {
        $supported = config('localization.supported', ['en']);
        $locale = $supported[0] ?? 'en';

        $response = $this->post('/locale', ['locale' => $locale]);

        $response->assertNoContent();
        $this->assertSame($locale, session(config('localization.session_key', 'locale')));
    }

    public function test_update_rejects_unsupported_locale(): void
    {
        $response = $this->post('/locale', ['locale' => 'xx']);

        $response->assertStatus(302); // validation redirect
        $this->assertNotEquals('xx', session(config('localization.session_key', 'locale')));
    }
}
