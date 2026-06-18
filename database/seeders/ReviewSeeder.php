<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class ReviewSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $demoSlug = SampleProductSeeder::demoProductSlug();

        if (! $demoSlug) {
            return;
        }

        $product = Product::query()
            ->where('slug', $demoSlug)
            ->first();

        if (! $product) {
            return;
        }

        $variants = ProductVariant::query()
            ->where('product_id', $product->id)
            ->orderBy('id')
            ->get();

        if ($variants->isEmpty()) {
            return;
        }

        $userIds = $this->seedUsers();
        $now = now();

        $reviews = [
            [
                'user_email' => 'ava.brooks@example.com',
                'variant_index' => 0,
                'rating' => 5,
                'content' => 'The finish feels premium and the battery easily lasts a full day of travel.',
                'gallery' => [],
                'video_id' => null,
                'status' => 'published',
                'published_at' => $now->copy()->subDays(6),
                'likes' => [
                    'mason.rivera@example.com',
                    'liam.parker@example.com',
                ],
            ],
            [
                'user_email' => 'isabella.chen@example.com',
                'variant_index' => 1,
                'rating' => 4,
                'content' => 'Camera detail is sharp and the display stays bright outdoors.',
                'gallery' => [],
                'video_id' => null,
                'status' => 'published',
                'published_at' => $now->copy()->subDays(4),
                'likes' => [
                    'ava.brooks@example.com',
                    'ethan.scott@example.com',
                ],
            ],
            [
                'user_email' => 'ethan.scott@example.com',
                'variant_index' => 2,
                'rating' => 5,
                'content' => 'Setup was quick, and the performance keeps up with heavy photo edits.',
                'gallery' => [],
                'video_id' => null,
                'status' => 'published',
                'published_at' => $now->copy()->subDays(2),
                'likes' => [
                    'sophia.ward@example.com',
                    'noah.reed@example.com',
                    'ava.brooks@example.com',
                ],
            ],
            [
                'user_email' => 'liam.parker@example.com',
                'variant_index' => 3,
                'rating' => 4,
                'content' => 'The speakers are loud and clear, and the new UI feels smooth.',
                'gallery' => [],
                'video_id' => null,
                'status' => 'published',
                'published_at' => $now->copy()->subDay(),
                'likes' => [
                    'isabella.chen@example.com',
                ],
            ],
        ];

        foreach ($reviews as $review) {
            $variant = $variants->get($review['variant_index']) ?? $variants->first();
            $userId = $userIds[$review['user_email']] ?? null;

            if (! $variant || ! $userId) {
                continue;
            }

            $gallery = $review['gallery'];
            $hasImage = $gallery !== [];

            DB::table('reviews')->updateOrInsert(
                [
                    'product_variant_id' => $variant->id,
                    'user_id' => $userId,
                ],
                [
                    'product_id' => $product->id,
                    'product_variant_id' => $variant->id,
                    'user_id' => $userId,
                    'rating' => $review['rating'],
                    'content' => $review['content'],
                    'gallery' => $gallery === [] ? null : json_encode($gallery),
                    'video_id' => $review['video_id'] ?? null,
                    'like_count' => 0,
                    'status' => $review['status'],
                    'has_image' => $hasImage,
                    'published_at' => $review['published_at'],
                    'created_at' => $now,
                    'updated_at' => $now,
                ]
            );

            $reviewId = DB::table('reviews')
                ->where('product_variant_id', $variant->id)
                ->where('user_id', $userId)
                ->value('id');

            if (! $reviewId) {
                continue;
            }

            $this->seedLikes($reviewId, $review['likes'], $userIds, $now);

            $likeCount = DB::table('review_likes')
                ->where('review_id', $reviewId)
                ->count();

            DB::table('reviews')
                ->where('id', $reviewId)
                ->update([
                    'like_count' => $likeCount,
                    'updated_at' => $now,
                ]);
        }
    }

    /**
     * @return array<string, int>
     */
    private function seedUsers(): array
    {
        $users = [
            ['name' => 'Ava Brooks', 'email' => 'ava.brooks@example.com'],
            ['name' => 'Mason Rivera', 'email' => 'mason.rivera@example.com'],
            ['name' => 'Isabella Chen', 'email' => 'isabella.chen@example.com'],
            ['name' => 'Ethan Scott', 'email' => 'ethan.scott@example.com'],
            ['name' => 'Liam Parker', 'email' => 'liam.parker@example.com'],
            ['name' => 'Sophia Ward', 'email' => 'sophia.ward@example.com'],
            ['name' => 'Noah Reed', 'email' => 'noah.reed@example.com'],
        ];

        $userIds = [];

        foreach ($users as $user) {
            $record = User::query()->firstOrCreate(
                ['email' => $user['email']],
                [
                    'name' => $user['name'],
                    'password' => Hash::make('password'),
                ]
            );

            $userIds[$user['email']] = $record->id;
        }

        return $userIds;
    }

    /**
     * @param  array<int, string>  $likeEmails
     * @param  array<string, int>  $userIds
     */
    private function seedLikes(int $reviewId, array $likeEmails, array $userIds, \Illuminate\Support\Carbon $now): void
    {
        foreach ($likeEmails as $email) {
            $userId = $userIds[$email] ?? null;

            if (! $userId) {
                continue;
            }

            DB::table('review_likes')->updateOrInsert(
                [
                    'review_id' => $reviewId,
                    'user_id' => $userId,
                ],
                [
                    'created_at' => $now,
                ]
            );
        }
    }
}
