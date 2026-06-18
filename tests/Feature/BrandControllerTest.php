<?php

namespace Tests\Feature;

use App\Models\Brand;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BrandControllerTest extends TestCase
{
    public function test_show_renders_catalog_page_with_brand_context(): void
    {
        $brand = Brand::query()->create([
            'name' => 'Acme Gadgets',
            'slug' => 'acme-gadgets',
            'description' => 'Test brand',
            'is_active' => true,
        ]);

        $response = $this->get(route('brands.show', [
            'slug' => $brand->slug,
            'id' => $brand->id,
        ]));

        $response->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Catalog/Page')
                ->has('filters')
                ->where('category', null)
                ->where('breadcrumbs.1.label', $brand->name));
    }
}
