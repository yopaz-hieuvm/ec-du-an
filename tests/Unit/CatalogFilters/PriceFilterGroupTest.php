<?php

namespace Tests\Unit\CatalogFilters;

use App\Services\CatalogFilters\PriceFilterGroup;
use Illuminate\Http\Request;
use Tests\TestCase;

class PriceFilterGroupTest extends TestCase
{
    public function test_build_sets_active_for_min_only(): void
    {
        $group = new PriceFilterGroup;
        $request = Request::create('/test', 'GET', ['min_price' => 1000]);

        $result = $group->build($request, null);

        $this->assertTrue($result['active']);
        $this->assertSame(1000, $result['selected']['min']);
        $this->assertNull($result['selected']['max']);
        $this->assertTrue(collect($result['options'])->contains('active', true));
    }

    public function test_build_sets_active_for_max_only(): void
    {
        $group = new PriceFilterGroup;
        $request = Request::create('/test', 'GET', ['max_price' => 500]);

        $result = $group->build($request, null);

        $this->assertTrue($result['active']);
        $this->assertSame(500, $result['selected']['max']);
        $this->assertNull($result['selected']['min']);
        $this->assertTrue(collect($result['options'])->contains('active', true));
    }

    public function test_build_sets_active_for_min_and_max(): void
    {
        $group = new PriceFilterGroup;
        $request = Request::create('/test', 'GET', ['min_price' => 500, 'max_price' => 1000]);

        $result = $group->build($request, null);

        $this->assertTrue($result['active']);
        $this->assertSame(['min' => 500, 'max' => 1000], $result['selected']);
        $this->assertTrue(collect($result['options'])->contains('active', true));
    }

    public function test_build_defaults_to_inactive_when_no_min_or_max(): void
    {
        $group = new PriceFilterGroup;
        $request = Request::create('/test', 'GET', []);

        $result = $group->build($request, null);

        $this->assertFalse($result['active']);
        $this->assertNull($result['selected']['min']);
        $this->assertNull($result['selected']['max']);
        $this->assertTrue(collect($result['options'])->contains(function ($option) {
            return ($option['min'] ?? null) === null;
        }));
    }
}
