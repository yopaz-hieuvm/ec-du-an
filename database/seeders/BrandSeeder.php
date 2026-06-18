<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BrandSeeder extends Seeder
{
    /**
     * Seed the brands table with predefined partner data.
     */
    public function run(): void
    {
        $partnerBrands = [
            [
                'name' => 'Coca-Cola',
                'logo' => 'brand/brand-1.png',
            ],
            [
                'name' => 'Zando',
                'logo' => 'brand/brand-2.png',
            ],
            [
                'name' => 'Cambrew Ltd',
                'logo' => 'brand/brand-3.png',
            ],
            [
                'name' => 'Unilever',
                'logo' => 'brand/brand-4.png',
            ],
            [
                'name' => 'Oppo',
                'logo' => 'brand/brand-5.png',
            ],
            [
                'name' => 'iOne',
                'logo' => 'brand/brand-6.png',
            ],
        ];

        foreach ($partnerBrands as $brandData) {
            Brand::updateOrCreate([
                'slug' => Str::slug($brandData['name']),
            ], [
                'name' => $brandData['name'],
                'description' => $brandData['description'] ?? $brandData['name'].' partner brand.',
                'image_url' => $brandData['logo'],
                'is_active' => true,
                'is_featured' => true,
            ]);
        }
    }
}
