<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CatalogControllerTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->createRootCategory();
    }

    public function test_catalog_page_loads_successfully(): void
    {
        $category = Category::query()->firstOrFail();

        $response = $this->get(
            route('products.index', ['slug' => $category->slug, 'id' => $category->id])
        );

        $response->assertOk();
    }

    public function test_products_page_exposes_filters_and_products(): void
    {
        $response = $this->get(route('products'));

        $response
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Catalog/Page')
                ->has('filters')
                ->has('products'));
    }

    public function test_catalog_index_filters_results_when_keyword_present(): void
    {
        $seller = Seller::query()->create([
            'email' => 'keyword-filter-seller@metmall.test',
            'shop_name' => 'Keyword Seller',
            'name' => 'Keyword Seller',
            'status' => 'active',
        ]);

        $category = Category::query()->create([
            'name' => 'Keyword Category',
            'slug' => 'keyword-category-'.Str::slug(Str::random(4)),
            'is_active' => true,
            'display_order' => 1,
        ]);

        $alpha = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Alpha Product',
            'slug' => 'alpha-product',
            'description' => 'First product.',
            'content' => 'First product.',
            'type' => 'simple',
            'price' => 120_000,
            'old_price' => 150_000,
            'stock' => 15,
            'rate' => 4.5,
            'sold' => 5,
            'reviews_count' => 2,
            'is_active' => true,
            'is_hot' => false,
        ]);

        $beta = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Beta Product',
            'slug' => 'beta-product',
            'description' => 'Second product.',
            'content' => 'Second product.',
            'type' => 'simple',
            'price' => 95_000,
            'old_price' => null,
            'stock' => 20,
            'rate' => 4.4,
            'sold' => 3,
            'reviews_count' => 1,
            'is_active' => true,
            'is_hot' => false,
        ]);

        $alpha->categories()->attach($category->id, ['is_primary' => true]);
        $beta->categories()->attach($category->id, ['is_primary' => true]);

        $this->get(route('products.index', [
            'slug' => $category->slug,
            'id' => $category->id,
        ]).'?q=Alpha')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Catalog/Page')
                ->has('products.data', 1)
                ->where('filters.q', 'Alpha')
                ->where('products.data.0.slug', 'alpha-product'));
    }

    public function test_catalog_index_filters_results_when_rating_selected(): void
    {
        $seller = Seller::query()->create([
            'email' => 'rating-filter-seller@metmall.test',
            'shop_name' => 'Rating Seller',
            'name' => 'Rating Seller',
            'status' => 'active',
        ]);

        $category = Category::query()->create([
            'name' => 'Rating Category',
            'slug' => 'rating-category-'.Str::slug(Str::random(4)),
            'is_active' => true,
            'display_order' => 2,
        ]);

        $highRating = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'High Rating Product',
            'slug' => 'high-rating-product',
            'description' => 'Highly rated product.',
            'content' => 'Highly rated product.',
            'type' => 'simple',
            'price' => 180_000,
            'old_price' => 200_000,
            'stock' => 10,
            'rate' => 4.3,
            'sold' => 9,
            'reviews_count' => 5,
            'is_active' => true,
            'is_hot' => true,
        ]);

        $lowRating = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Low Rating Product',
            'slug' => 'low-rating-product',
            'description' => 'Low rated product.',
            'content' => 'Low rated product.',
            'type' => 'simple',
            'price' => 80_000,
            'old_price' => 100_000,
            'stock' => 5,
            'rate' => 3.2,
            'sold' => 2,
            'reviews_count' => 1,
            'is_active' => true,
            'is_hot' => false,
        ]);

        $superRating = Product::query()->create([
            'seller_id' => $seller->id,
            'name' => 'Super Rating Product',
            'slug' => 'super-rating-product',
            'description' => 'Top rated product.',
            'content' => 'Top rated product.',
            'type' => 'simple',
            'price' => 220_000,
            'old_price' => 250_000,
            'stock' => 20,
            'rate' => 4.8,
            'sold' => 12,
            'reviews_count' => 6,
            'is_active' => true,
            'is_hot' => true,
        ]);

        $highRating->categories()->attach($category->id, ['is_primary' => true]);
        $lowRating->categories()->attach($category->id, ['is_primary' => true]);
        $superRating->categories()->attach($category->id, ['is_primary' => true]);

        $this->get(route('products.index', [
            'slug' => $category->slug,
            'id' => $category->id,
        ]).'?rating=4')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Catalog/Page')
                ->has('products.data', 1)
                ->where('filters.groups.4.id', 'rating')
                ->where('filters.groups.4.selected', 4)
                ->where('products.data.0.slug', 'high-rating-product'));
    }

    public function test_products_page_applies_price_desc_sort(): void
    {
        $seller = Seller::factory()->create();

        Product::factory()->create([
            'seller_id' => $seller->id,
            'slug' => 'budget-gadget',
            'price' => 90_000,
            'name' => 'Budget Gadget',
        ]);

        Product::factory()->create([
            'seller_id' => $seller->id,
            'slug' => 'premium-gadget',
            'price' => 200_000,
            'name' => 'Premium Gadget',
        ]);

        $this->get(route('products', ['sort' => 'price-desc']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Catalog/Page')
                ->where('products.data.0.slug', 'premium-gadget')
                ->where('sortOptions.3.value', 'price-desc')
                ->where('sortOptions.3.active', true));
    }

    private function createRootCategory(): void
    {
        Category::query()->create([
            'name' => 'Root Category',
            'slug' => 'root-category',
            'is_active' => true,
            'display_order' => 0,
        ]);
    }
}
