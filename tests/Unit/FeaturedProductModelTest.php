<?php

namespace Tests\Unit;

use App\Models\FeaturedProduct;
use Tests\TestCase;

class FeaturedProductModelTest extends TestCase
{
    public function test_is_active_returns_false_when_flag_disabled(): void
    {
        $featured = FeaturedProduct::factory()->create([
            'is_active' => false,
            'started_at' => now()->subWeek(),
            'ended_at' => now()->addWeek(),
        ]);

        $this->assertFalse($featured->is_active);
    }

    public function test_is_active_respects_start_and_end_dates(): void
    {
        $futureSlot = FeaturedProduct::factory()->create([
            'started_at' => now()->addDay(),
            'ended_at' => now()->addDays(3),
            'is_active' => true,
        ]);
        $expiredSlot = FeaturedProduct::factory()->create([
            'started_at' => now()->subDays(5),
            'ended_at' => now()->subDay(),
            'is_active' => true,
        ]);
        $activeSlot = FeaturedProduct::factory()->create([
            'started_at' => now()->subDay(),
            'ended_at' => now()->addDay(),
            'is_active' => true,
        ]);

        $this->assertFalse($futureSlot->is_active);
        $this->assertFalse($expiredSlot->is_active);
        $this->assertTrue($activeSlot->is_active);
    }

    public function test_scope_for_type_filters_and_falls_back_to_default(): void
    {
        FeaturedProduct::factory()->create(['type' => FeaturedProduct::TYPE_HOT_DEAL]);
        FeaturedProduct::factory()->create(['type' => FeaturedProduct::TYPE_FEATURED]);

        $hotDeal = FeaturedProduct::forType(FeaturedProduct::TYPE_HOT_DEAL)->get();
        $defaultType = FeaturedProduct::forType('unknown-type')->get();

        $this->assertCount(1, $hotDeal);
        $this->assertSame(FeaturedProduct::TYPE_FEATURED, $defaultType->first()->type);
    }
}
