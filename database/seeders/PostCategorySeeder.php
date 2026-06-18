<?php

namespace Database\Seeders;

use App\Models\PostCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PostCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'E-Commerce'],
            ['name' => 'Metmall Updates'],
            ['name' => 'Tech Insights'],
        ];

        foreach ($categories as $index => $data) {
            PostCategory::updateOrCreate(
                ['slug' => Str::slug($data['name'])],
                array_merge($data, [
                    'sort_order' => $index,
                    'is_active' => true,
                ])
            );
        }
    }
}
