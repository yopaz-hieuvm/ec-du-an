<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderControllerSmokeTest extends TestCase
{
    use RefreshDatabase;

    public function test_place_order_validation_errors_on_empty_payload(): void
    {
        $this->postJson('/api/orders', [])->assertStatus(422);
    }
}
