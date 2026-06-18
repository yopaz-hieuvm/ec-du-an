<?php

namespace Tests\Unit;

use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Tests\TestCase;

class CategoryModelTest extends TestCase
{
    public function test_category_resource_localizes_attributes(): void
    {
        $category = Category::factory()->create([
            'name' => 'Tech',
            'name_km' => 'បច្ចេកវិទ្យា',
            'description' => 'Tech category',
            'description_km' => 'ប្រភេទបច្ចេកវិទ្យា',
            'meta_title' => 'Meta',
            'meta_title_km' => 'ម៉េតា',
            'meta_description' => 'Meta description',
            'meta_description_km' => 'ការពិពណ៌នា',
        ]);

        $previousLocale = app()->getLocale();

        try {
            app()->setLocale('km-KH');

            $payload = CategoryResource::make($category)->resolve();

            $this->assertSame('បច្ចេកវិទ្យា', $payload['name']);
            $this->assertSame('ប្រភេទបច្ចេកវិទ្យា', $payload['description']);
            $this->assertSame('ម៉េតា', $payload['meta_title']);
            $this->assertSame('ការពិពណ៌នា', $payload['meta_description']);
        } finally {
            app()->setLocale($previousLocale);
        }
    }

    public function test_roots_scope_only_returns_root_nodes(): void
    {
        $root = Category::factory()->create();
        Category::factory()->create(['parent_id' => $root->id]);

        $this->assertCount(1, Category::roots()->get());
        $this->assertTrue(Category::roots()->first()->is($root));
    }

    public function test_url_attribute_contains_slug_and_id(): void
    {
        $category = Category::factory()->create(['slug' => 'favorites']);

        $this->assertStringContainsString($category->slug, $category->url);
        $this->assertStringContainsString((string) $category->id, $category->url);
    }
}
