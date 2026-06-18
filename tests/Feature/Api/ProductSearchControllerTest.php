<?php

namespace Tests\Feature\Api;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductSearchControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_returns_matching_products_by_keyword(): void
    {
        Product::factory()->create(['name' => 'Red Phone', 'slug' => 'red-phone']);
        Product::factory()->create(['name' => 'Blue Laptop', 'slug' => 'blue-laptop']);

        $response = $this->getJson('/api/products/search?q=phone')
            ->assertOk()
            ->json() ?? [];

        $this->assertCount(1, $response);
        $this->assertEquals('Red Phone', $response[0]['name']);
    }

    public function test_returns_empty_array_when_no_keyword(): void
    {
        Product::factory()->create(['name' => 'Green Tablet', 'slug' => 'green-tablet']);

        $response = $this->getJson('/api/products/search?q=')
            ->assertOk()
            ->json() ?? [];

        $this->assertIsArray($response);
        $this->assertEmpty($response);
    }
}
