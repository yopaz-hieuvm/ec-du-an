<?php

namespace Tests\Feature;

use App\Http\Resources\ProductShowResource;
use App\Models\Category;
use App\Models\Product;
use App\Models\Seller;
use Database\Seeders\SampleProductSeeder;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProductShowcaseControllerTest extends TestCase
{
    private Product $product;

    protected function setUp(): void
    {
        parent::setUp();

        Seller::query()->create([
            'email' => 'showcase-seller@metmall.test',
            'shop_name' => 'Showcase Shop',
            'name' => 'Showcase Shop',
            'status' => 'active',
        ]);

        Category::query()->create([
            'name' => 'Demo Category',
            'slug' => 'demo-category',
            'is_active' => true,
            'display_order' => 1,
        ]);

        (new SampleProductSeeder)->run();

        $slug = SampleProductSeeder::demoProductSlug();
        $slug = $slug ?: 'iphone-17-001';

        $this->product = Product::query()
            ->with('variants')
            ->where('slug', $slug)
            ->firstOrFail();
    }

    public function test_show_renders_product_payload(): void
    {
        $response = $this->get(route('product.show', [
            'slug' => $this->product->slug,
            'id' => $this->product->id,
        ]));

        $response
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/Show')
                ->has('product')
                ->where('product.slug', $this->product->slug)
                ->where('product.seller.id', $this->product->seller_id)
                ->where('meta.title', ProductShowResource::make($this->product)->resolve()['name'])
                ->has('default_variant_id')
                ->has('relatedProducts')
                ->has('breadcrumbs'));
    }

    public function test_show_redirects_to_canonical_slug(): void
    {
        $response = $this->get(route('product.show', [
            'slug' => 'mismatched-slug',
            'id' => $this->product->id,
        ]));

        $response->assertRedirect(route('product.show', [
            'slug' => $this->product->slug,
            'id' => $this->product->id,
        ]));
    }

    public function test_quick_view_returns_json_payload(): void
    {
        $defaultVariantId = $this->product->variants->sortBy('id')->first()?->id;

        $this->assertNotNull($defaultVariantId, 'Sample product must expose at least one variant');

        $this->withMiddleware();

        $response = $this->getJson(route('product.quick-view', [
            'product' => $this->product->id,
        ]));
        $response
            ->assertOk()
            ->assertJsonPath('product.slug', $this->product->slug)
            ->assertJsonPath('default_variant_id', $defaultVariantId)
            ->assertJsonStructure([
                'product' => [
                    'id',
                    'slug',
                    'final_price',
                    'variants',
                    'attributes',
                    'seller',
                    'categories',
                ],
                'default_variant_id',
            ]);
    }
}
