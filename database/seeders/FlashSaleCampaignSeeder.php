<?php

namespace Database\Seeders;

use App\Models\FlashSaleCampaign;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class FlashSaleCampaignSeeder extends Seeder
{
    private const DEFAULT_DISCOUNT_PERCENT = 10;

    public function run(): void
    {
        $baseName = 'Flash Sale Campaign';
        $startOfDay = Carbon::now()->startOfDay();
        $slots = [
            ['label' => 'Today', 'offset' => 0, 'status' => 'active', 'featured' => true, 'priority' => 10],
            ['label' => 'Tomorrow', 'offset' => 1, 'status' => 'draft', 'featured' => false, 'priority' => 5],
            ['label' => 'Day After', 'offset' => 2, 'status' => 'draft', 'featured' => false, 'priority' => 1],
        ];

        foreach ($slots as $index => $slot) {
            $start = (clone $startOfDay)->addDays($slot['offset']);
            $baseSlug = Str::slug("{$baseName} {$slot['label']}");

            $campaign = FlashSaleCampaign::updateOrCreate(
                ['slug' => "{$baseSlug}-{$slot['offset']}"],
                [
                    'name' => "{$baseName} {$slot['label']}",
                    'start_at' => $start,
                    'end_at' => (clone $start)->endOfDay(),
                    'status' => $slot['status'],
                    'discount_type' => 'percent',
                    'discount_value' => self::DEFAULT_DISCOUNT_PERCENT,
                    'background_image' => null,
                    'side_banner' => null,
                    'top_banner' => null,
                    'is_featured' => $slot['featured'],
                    'priority' => $slot['priority'],
                ],
            );

            // $this->command?->info(sprintf(
            //     '[%d] %s (%s → %s)',
            //     $index + 1,
            //     $campaign->name,
            //     $campaign->start_at->toDateTimeString(),
            //     $campaign->end_at->toDateTimeString(),
            // ));
        }
    }
}
