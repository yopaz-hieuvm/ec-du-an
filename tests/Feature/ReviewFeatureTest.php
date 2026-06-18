<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\UploadFile;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReviewFeatureTest extends TestCase
{
    public function test_show_includes_review_summary_and_filters(): void
    {
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $image = $this->createUploadFile($product, $variant, 'image', 'reviews/sample-1.png');

        $this->createReview($product, $variant, $user, [
            'rating' => 5,
            'gallery' => [$image->id],
        ]);
        $this->createReview($product, $variant, $otherUser, [
            'rating' => 3,
        ]);
        $this->createReview($product, $variant, $otherUser, [
            'rating' => 2,
            'status' => 'pending',
            'published_at' => null,
        ]);

        $response = $this->get(route('product.show', [
            'slug' => $product->slug,
            'id' => $product->id,
        ]).'?tab=reviews');

        $response
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/Show')
                ->has('reviews.data', 2)
                ->where('reviewSummary.rating_total', 2)
                ->where('reviewSummary.with_picture_count', 1)
                ->where('reviewFilters.rating', 'all')
                ->where('reviewFilters.with_picture', false));
    }

    public function test_show_filters_reviews_by_rating_and_picture(): void
    {
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);
        $user = User::factory()->create();
        $imageA = $this->createUploadFile($product, $variant, 'image', 'reviews/sample-2.png');
        $imageB = $this->createUploadFile($product, $variant, 'image', 'reviews/sample-3.png');

        $this->createReview($product, $variant, $user, [
            'rating' => 5,
            'gallery' => [$imageA->id],
        ]);
        $this->createReview($product, $variant, $user, [
            'rating' => 5,
            'has_image' => false,
            'gallery' => [],
        ]);
        $this->createReview($product, $variant, $user, [
            'rating' => 4,
            'gallery' => [$imageB->id],
        ]);

        $response = $this->get(route('product.show', [
            'slug' => $product->slug,
            'id' => $product->id,
        ]).'?tab=reviews&review_rating=5&review_with_picture=1');

        $response
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/Show')
                ->has('reviews.data', 1)
                ->where('reviews.data.0.rating', 5)
                ->where('reviewFilters.rating', '5')
                ->where('reviewFilters.with_picture', true));
    }

    public function test_show_marks_liked_reviews_for_user(): void
    {
        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);
        $user = User::factory()->create();
        $reviewer = User::factory()->create();

        $likedReview = $this->createReview($product, $variant, $reviewer, [
            'rating' => 5,
            'published_at' => now(),
        ]);
        $this->createReview($product, $variant, $reviewer, [
            'rating' => 4,
            'published_at' => now()->subDay(),
        ]);

        DB::table('review_likes')->insert([
            'review_id' => $likedReview->id,
            'user_id' => $user->id,
            'created_at' => now(),
        ]);
        $likedReview->update(['like_count' => 1]);

        $response = $this->actingAs($user)->get(route('product.show', [
            'slug' => $product->slug,
            'id' => $product->id,
        ]).'?tab=reviews');

        $response
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/Show')
                ->has('reviews.data', 2)
                ->where('reviews.data.0.is_liked', true)
                ->where('reviews.data.0.likes', 1)
                ->where('reviews.data.1.is_liked', false));
    }

    public function test_review_like_toggle_adds_and_removes_like(): void
    {
        $this->withMiddleware()->withoutMiddleware(VerifyCsrfToken::class);

        $product = Product::factory()->create();
        $variant = ProductVariant::factory()->create(['product_id' => $product->id]);
        $user = User::factory()->create();
        $reviewer = User::factory()->create();

        $review = $this->createReview($product, $variant, $reviewer, [
            'rating' => 4,
        ]);

        $this->actingAs($user)
            ->post(route('reviews.like', ['review' => $review->id]))
            ->assertRedirect();

        $this->assertDatabaseHas('review_likes', [
            'review_id' => $review->id,
            'user_id' => $user->id,
        ]);
        $this->assertDatabaseHas('reviews', [
            'id' => $review->id,
            'like_count' => 1,
        ]);

        $this->actingAs($user)
            ->post(route('reviews.like', ['review' => $review->id]))
            ->assertRedirect();

        $this->assertDatabaseMissing('review_likes', [
            'review_id' => $review->id,
            'user_id' => $user->id,
        ]);
        $this->assertDatabaseHas('reviews', [
            'id' => $review->id,
            'like_count' => 0,
        ]);
    }

    private function createReview(
        Product $product,
        ProductVariant $variant,
        User $user,
        array $overrides = []
    ): Review {
        $gallery = $overrides['gallery'] ?? [];
        $hasImage = $overrides['has_image'] ?? (is_array($gallery) && count($gallery) > 0);

        return Review::query()->create(array_merge([
            'product_id' => $product->id,
            'product_variant_id' => $variant->id,
            'user_id' => $user->id,
            'rating' => 5,
            'content' => 'Great product.',
            'gallery' => $gallery,
            'video_id' => null,
            'like_count' => 0,
            'status' => 'published',
            'has_image' => $hasImage,
            'published_at' => now(),
        ], $overrides));
    }

    private function createUploadFile(
        Product $product,
        ProductVariant $variant,
        string $type,
        ?string $path = null
    ): UploadFile {
        return UploadFile::query()->create([
            'context' => 'review',
            'context_id' => $product->id,
            'type' => $type,
            'original_path' => $path
                ?? "reviews/{$product->id}/original/test-{$type}.".($type === 'video' ? 'mp4' : 'jpg'),
            'processed_medium_path' => $type === 'image' && $path ? "processed/{$path}" : null,
            'mime' => $type === 'video' ? 'video/mp4' : 'image/jpeg',
            'size' => 1024,
            'status' => 'done',
        ]);
    }
}
