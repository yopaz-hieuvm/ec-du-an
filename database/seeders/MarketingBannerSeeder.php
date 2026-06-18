<?php

namespace Database\Seeders;

use App\Models\MarketingBanner;
use App\Models\MarketingBannerItem;
use App\Models\UploadFile;
use Illuminate\Database\Seeder;

class MarketingBannerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $banner = MarketingBanner::updateOrCreate(
            ['code' => 'hero_home'],
            [
                'name' => 'Homepage Hero',
                'placement' => 'hero_home',
                'status' => MarketingBanner::STATUS_ACTIVE,
                'start_at' => now()->subDay(),
                'end_at' => null,
            ],
        );

        $items = [
            [
                'path' => 'banners/1.png',
                'title' => 'Trendsetting Tech',
                'subtitle' => 'Stay ahead with fresh arrivals.',
                'link_url' => '/products',
            ],
            [
                'path' => 'banners/2.png',
                'title' => 'Daily Essentials',
                'subtitle' => 'Stock up on trusted favorites.',
                'link_url' => '/products',
            ],
            [
                'path' => 'banners/3.png',
                'title' => 'Creators’ Corner',
                'subtitle' => 'Gear built for makers and doers.',
                'link_url' => '/products',
            ],
            [
                'path' => 'banners/4.png',
                'title' => 'Weekend Specials',
                'subtitle' => 'Limited offers while supplies last.',
                'link_url' => '/products',
            ],
        ];

        foreach ($items as $index => $item) {
            $uploadFile = UploadFile::updateOrCreate(
                ['original_path' => $item['path']],
                [
                    'context' => 'marketing_banner_item',
                    'context_id' => 0,
                    'type' => 'image',
                    'processed_thumb_path' => null,
                    'processed_medium_path' => null,
                    'mime' => 'image/png',
                    'size' => 1024,
                    'status' => 'done',
                ],
            );

            $bannerItem = MarketingBannerItem::updateOrCreate(
                [
                    'banner_id' => $banner->id,
                    'sort_order' => $index + 1,
                ],
                [
                    'upload_file_id' => $uploadFile->id,
                    'title' => $item['title'],
                    'subtitle' => $item['subtitle'],
                    'link_url' => $item['link_url'],
                    'open_in_new_tab' => false,
                    'status' => MarketingBannerItem::STATUS_ACTIVE,
                ],
            );

            if ($uploadFile->context_id !== $bannerItem->id) {
                $uploadFile->context = 'marketing_banner_item';
                $uploadFile->context_id = $bannerItem->id;
                $uploadFile->save();
            }
        }
    }
}
