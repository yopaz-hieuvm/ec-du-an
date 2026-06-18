<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class HealthControllerTest extends TestCase
{
    public function test_health_endpoint_reports_service_status(): void
    {
        $response = $this->get('/health');

        $response->assertOk()
            ->assertJsonStructure([
                'client_ip',
                'host',
                'hostname',
                'proto',
                'method',
                'url',
                'database_connection',
                'database_connected',
            ])
            ->assertJson([
                'method' => 'GET',
                'url' => url('/health'),
                'database_connection' => Config::get('database.default'),
                'database_connected' => true,
            ]);
    }
}
