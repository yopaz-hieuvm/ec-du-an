<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\PostCategory;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class PostSeeder extends Seeder
{
    public function run(): void
    {
        $posts = [
            [
                'name' => 'E-Commerce vs. E-Business: Unpacking the Key Differences',
                'description' => 'E-Commerce vs. E-Business: Unpacking the Key Differences',
                'content' => 'E-Commerce vs. E-Business: Unpacking the Key Differences',
                'image_url' => 'posts/latest-news-1.png',
                'tags' => ['E-Commerce', 'Business', 'Retail'],
            ],
            [
                'name' => 'AI in Retail: How Smart AI is Revolutionizing Shopping | SmartDev',
                'description' => 'AI in Retail: How Smart AI is Revolutionizing Shopping | SmartDev',
                'content' => 'AI in Retail: How Smart AI is Revolutionizing Shopping | SmartDev',
                'image_url' => 'posts/latest-news-2.jpg',
                'tags' => ['AI', 'Retail', 'Trends'],
            ],
            [
                'name' => 'Revolutionizing the Shopping Experience: How E-commerce Has Transformed the Way We Buy',
                'description' => 'Revolutionizing the Shopping Experience: How E-commerce Has Transformed the Way We Buy',
                'content' => 'Revolutionizing the Shopping Experience: How E-commerce Has Transformed the Way We Buy',
                'image_url' => 'posts/latest-news-3.jpg',
                'tags' => ['E-Commerce', 'Customer Experience'],
            ],
        ];

        $category = PostCategory::where('slug', 'e-commerce')->first();

        foreach ($posts as $index => $data) {
            Post::updateOrCreate(
                ['slug' => Str::slug($data['name'])],
                array_merge($data, [
                    'sort_order' => $index,
                    'language' => 'en-US',
                    'is_active' => true,
                    'post_category_id' => $category->id ?? null,
                ])
            );
        }
    }
}
