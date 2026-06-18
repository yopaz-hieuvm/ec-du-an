<?php

namespace Tests\Unit;

use App\Models\Category;
use App\Models\Product;
use App\Models\Seller;
use App\Services\CatalogFilters;
use App\Services\ProductCatalogFilters;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Tests\TestCase;

class ProductCatalogFiltersTest extends TestCase
{
    public function test_apply_filters_to_products_respects_keyword(): void
    {
        $seller = Seller::factory()->create([
            'email' => 'keyword-filter-seller+'.Str::uuid().'@metmall.test',
            'shop_name' => 'Filter Seller',
            'name' => 'Filter Seller',
        ]);

        Product::factory()->create([
            'seller_id' => $seller->id,
            'name' => 'Alpha Variant Product',
            'slug' => 'alpha-product',
            'description' => 'First product.',
            'content' => 'First product.',
            'type' => 'simple',
            'price' => 100_000,
            'old_price' => 120_000,
            'stock' => 10,
            'rate' => 4.2,
            'sold' => 5,
            'reviews_count' => 2,
            'is_active' => true,
            'is_hot' => false,
        ]);

        Product::factory()->create([
            'seller_id' => $seller->id,
            'name' => 'Beta Variant Product',
            'slug' => 'beta-product',
            'description' => 'Second product.',
            'content' => 'Second product.',
            'type' => 'simple',
            'price' => 90_000,
            'old_price' => 110_000,
            'stock' => 8,
            'rate' => 3.8,
            'sold' => 2,
            'reviews_count' => 1,
            'is_active' => true,
            'is_hot' => false,
        ]);

        $request = Request::create('/test', 'GET', [
            'q' => 'Alpha',
        ]);

        $filters = [];
        $builder = Product::query()->where('seller_id', $seller->id);

        $catalogFilters = new ProductCatalogFilters;
        $catalogFilters->applyFiltersToProducts($builder, $request, $filters);

        $resultSlugs = $builder->pluck('slug')->all();

        $this->assertSame(['alpha-product'], array_values(array_unique($resultSlugs)));
    }

    public function test_apply_filters_to_products_respects_rating_filters(): void
    {
        $seller = Seller::factory()->create();

        Product::factory()->create([
            'seller_id' => $seller->id,
            'name' => 'Premium Rated Product',
            'slug' => 'premium-rated',
            'price' => 200_000,
            'rate' => 4.9,
            'is_active' => true,
        ]);

        Product::factory()->create([
            'seller_id' => $seller->id,
            'name' => 'Four Star Product',
            'slug' => 'four-star',
            'price' => 150_000,
            'rate' => 4.2,
            'is_active' => true,
        ]);

        $request = Request::create('/test', 'GET', [
            'ratings' => '4',
        ]);

        $filters = [];
        $builder = Product::query();

        $catalogFilters = new ProductCatalogFilters;
        $catalogFilters->applyFiltersToProducts($builder, $request, $filters);

        $resultSlugs = array_values(array_unique($builder->pluck('slug')->all()));

        $this->assertContains('four-star', $resultSlugs);
        $this->assertNotContains('premium-rated', $resultSlugs);
    }

    public function test_apply_filters_to_products_respects_min_price(): void
    {
        $seller = Seller::factory()->create();
        Product::factory()->create(['seller_id' => $seller->id, 'price' => 50_000, 'is_active' => true, 'slug' => 'low']);
        Product::factory()->create(['seller_id' => $seller->id, 'price' => 200_000, 'is_active' => true, 'slug' => 'high']);

        $request = Request::create('/test', 'GET', ['min_price' => 100_000]);
        $builder = Product::query();
        (new ProductCatalogFilters)->applyFiltersToProducts($builder, $request, []);

        $resultSlugs = $builder->pluck('slug')->all();
        $this->assertContains('high', $resultSlugs);
        $this->assertNotContains('low', $resultSlugs);
    }

    public function test_apply_filters_to_products_respects_max_price(): void
    {
        $seller = Seller::factory()->create();
        Product::factory()->create(['seller_id' => $seller->id, 'price' => 50_000, 'is_active' => true, 'slug' => 'low']);
        Product::factory()->create(['seller_id' => $seller->id, 'price' => 200_000, 'is_active' => true, 'slug' => 'high']);

        $request = Request::create('/test', 'GET', ['max_price' => 100_000]);
        $builder = Product::query();
        (new ProductCatalogFilters)->applyFiltersToProducts($builder, $request, []);

        $resultSlugs = $builder->pluck('slug')->all();
        $this->assertContains('low', $resultSlugs);
        $this->assertNotContains('high', $resultSlugs);
    }

    public function test_apply_filters_to_products_respects_min_and_max_price(): void
    {
        $seller = Seller::factory()->create();
        Product::factory()->create(['seller_id' => $seller->id, 'price' => 50_000, 'is_active' => true, 'slug' => 'low']);
        Product::factory()->create(['seller_id' => $seller->id, 'price' => 120_000, 'is_active' => true, 'slug' => 'mid']);
        Product::factory()->create(['seller_id' => $seller->id, 'price' => 220_000, 'is_active' => true, 'slug' => 'high']);

        $request = Request::create('/test', 'GET', ['min_price' => 100_000, 'max_price' => 200_000]);
        $builder = Product::query();
        (new ProductCatalogFilters)->applyFiltersToProducts($builder, $request, []);

        $resultSlugs = $builder->pluck('slug')->all();
        $this->assertContains('mid', $resultSlugs);
        $this->assertNotContains('low', $resultSlugs);
        $this->assertNotContains('high', $resultSlugs);
    }

    public function test_build_filters_returns_category_and_price_payload(): void
    {
        $rootCategory = Category::factory()->create([
            'name' => 'Electronics',
            'slug' => 'electronics',
            'display_order' => 1,
        ]);

        Category::factory()->create([
            'name' => 'Home',
            'slug' => 'home',
            'display_order' => 2,
        ]);

        $seller = Seller::factory()->create();

        $budget = Product::factory()->create([
            'seller_id' => $seller->id,
            'slug' => 'budget-gadget',
            'price' => 100_000,
            'name' => 'Budget Gadget',
            'rate' => 3.6,
            'is_active' => true,
        ]);

        $premium = Product::factory()->create([
            'seller_id' => $seller->id,
            'slug' => 'premium-gadget',
            'price' => 300_000,
            'name' => 'Premium Gadget',
            'rate' => 4.8,
            'is_active' => true,
        ]);

        $budget->categories()->attach($rootCategory->id, ['is_primary' => true]);
        $premium->categories()->attach($rootCategory->id, ['is_primary' => true]);

        $request = Request::create('/test', 'GET', [
            'q' => 'device',
            'min_price' => 40_000,
            'max_price' => 200_000,
        ]);

        $filters = (new ProductCatalogFilters)->buildFilters($request, $rootCategory, ['value' => 'price-desc'], $seller);

        $this->assertSame($rootCategory->id, $filters['categories'][0]['id']);
        $this->assertSame(2, $filters['categories'][0]['count']);
        $this->assertSame('device', $filters['query']);
        $this->assertSame(100_000, $filters['price']['min']);
        $this->assertSame(300_000, $filters['price']['max']);
        $this->assertSame([100_000, 200_000], $filters['price']['selected']);
        $this->assertSame(2, $filters['resultCount']);

        $priceDesc = collect($filters['sortOptions'])->first(fn ($option) => $option['value'] === 'price-desc');
        $this->assertNotNull($priceDesc);
        $this->assertTrue($priceDesc['active']);
        $this->assertContains('Samsung', $filters['tags']);
    }

    public function test_catalog_filters_price_active_filter_has_label_match(): void
    {
        $priceGroup = [
            'id' => 'price',
            'selected' => [
                'min' => 100_000,
                'max' => 200_000,
            ],
            'options' => [
                [
                    'min' => 100_000,
                    'max' => 200_000,
                    'label' => '100k - 200k',
                ],
                [
                    'min' => 200_000,
                    'max' => 300_000,
                    'label' => '200k - 300k',
                ],
            ],
        ];

        $filters = (new CatalogFilters(
            new \App\Services\CatalogFilters\CategoryFilterGroup,
            new \App\Services\CatalogFilters\BrandFilterGroup,
            new \App\Services\CatalogFilters\KeywordFilterGroup,
            new \App\Services\CatalogFilters\PriceFilterGroup,
            new \App\Services\CatalogFilters\RatingFilterGroup,
            new \App\Services\CatalogFilters\AttributeFilterGroup,
        ))->make(new Request, null);

        $activeFilters = (new \ReflectionClass(CatalogFilters::class))
            ->getMethod('resolveActiveFilters')
            ->invokeArgs(new CatalogFilters(
                new \App\Services\CatalogFilters\CategoryFilterGroup,
                new \App\Services\CatalogFilters\BrandFilterGroup,
                new \App\Services\CatalogFilters\KeywordFilterGroup,
                new \App\Services\CatalogFilters\PriceFilterGroup,
                new \App\Services\CatalogFilters\RatingFilterGroup,
                new \App\Services\CatalogFilters\AttributeFilterGroup,
            ), [[$priceGroup]]);

        $this->assertCount(1, $activeFilters);
        $this->assertSame('price', $activeFilters[0]['group']);
        $this->assertSame(100_000, $activeFilters[0]['value']['min']);
        $this->assertSame(200_000, $activeFilters[0]['value']['max']);
        $this->assertSame('100k - 200k', $activeFilters[0]['label']);
    }
}
