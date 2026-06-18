<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Seller;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SellerControllerTest extends TestCase
{
    public function test_index_exposes_sellers_and_filters(): void
    {
        Seller::factory()->create(['status' => 'active', 'shop_name' => 'Active Shop']);
        Seller::factory()->create(['status' => 'inactive', 'shop_name' => 'Inactive Shop']);

        $this->get(route('stores.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Stores/Index')
                ->has('sellers.data')
                ->where('filters.status', null)
                ->where('filters.per_page', 12));
    }

    public function test_show_returns_catalog_page_for_seller(): void
    {
        $seller = Seller::factory()->create(['shop_name' => 'Featured Seller']);
        Product::factory()->create([
            'seller_id' => $seller->id,
            'is_active' => true,
        ]);

        $this->get(route('stores.show', ['seller' => $seller->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Stores/Show')
                ->has('products.data'));
    }
}
