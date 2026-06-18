<?php

namespace Tests\Unit;

use App\Models\Category;
use App\Models\Product;
use App\Models\Seller;
use App\Services\CatalogProducts;
use Illuminate\Http\Request;
use Tests\TestCase;

class CatalogProductsTest extends TestCase
{
    public function test_scopes_products_to_category_descendants(): void
    {
        $rootCategory = Category::create([
            'name' => 'Electronics',
            'slug' => 'electronics',
            'is_active' => true,
        ]);

        $childCategory = Category::create([
            'name' => 'Smartphones',
            'slug' => 'smartphones',
            'is_active' => true,
        ]);
        $childCategory->appendToNode($rootCategory)->save();

        $otherCategory = Category::create([
            'name' => 'Home',
            'slug' => 'home',
            'is_active' => true,
        ]);

        $seller = Seller::factory()->create();

        $insideProduct = Product::create([
            'seller_id' => $seller->id,
            'name' => 'Inside Electronics',
            'slug' => 'inside-electronics',
            'price' => 1_000,
            'is_active' => true,
            'type' => 'simple',
        ]);
        $insideProduct->categories()->attach($childCategory->id, ['is_primary' => true]);

        $outsideProduct = Product::create([
            'seller_id' => $seller->id,
            'name' => 'Home Appliance',
            'slug' => 'home-appliance',
            'price' => 2_000,
            'is_active' => true,
            'type' => 'simple',
        ]);
        $outsideProduct->categories()->attach($otherCategory->id, ['is_primary' => true]);

        $request = Request::create('/catalog');
        $filters = ['groups' => []];

        $paginator = app(CatalogProducts::class)
            ->paginate($request, $filters, null, $rootCategory);

        $this->assertCount(1, $paginator->items());
        $this->assertSame($insideProduct->id, $paginator->items()[0]->id);
    }

    public function test_category_query_excludes_products_from_other_branches(): void
    {
        $rootCategory = Category::create([
            'name' => 'Electronics',
            'slug' => 'electronics',
            'is_active' => true,
        ]);

        $childCategory = Category::create([
            'name' => 'Smartphones',
            'slug' => 'smartphones',
            'is_active' => true,
        ]);
        $childCategory->appendToNode($rootCategory)->save();

        $otherCategory = Category::create([
            'name' => 'Garden',
            'slug' => 'garden',
            'is_active' => true,
        ]);

        $seller = Seller::factory()->create();

        $insideProduct = Product::create([
            'seller_id' => $seller->id,
            'name' => 'Inside Electronics',
            'slug' => 'inside-electronics',
            'price' => 1_000,
            'is_active' => true,
            'type' => 'simple',
        ]);
        $insideProduct->categories()->attach($childCategory->id, ['is_primary' => true]);

        $outsideProduct = Product::create([
            'seller_id' => $seller->id,
            'name' => 'Garden Toolset',
            'slug' => 'garden-toolset',
            'price' => 500,
            'is_active' => true,
            'type' => 'simple',
        ]);
        $outsideProduct->categories()->attach($otherCategory->id, ['is_primary' => true]);

        $request = Request::create('/catalog');
        $filters = ['groups' => []];

        $paginator = app(CatalogProducts::class)
            ->paginate($request, $filters, null, $childCategory);

        $ids = array_map(fn ($product) => $product->id, $paginator->items());

        $this->assertContains($insideProduct->id, $ids);
        $this->assertNotContains($outsideProduct->id, $ids);
    }
}
