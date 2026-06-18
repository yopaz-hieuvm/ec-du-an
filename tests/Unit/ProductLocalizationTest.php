<?php

namespace Tests\Unit;

use App\Http\Resources\ProductCardResource;
use App\Http\Resources\ProductShowResource;
use App\Models\Product;
use Tests\TestCase;

class ProductLocalizationTest extends TestCase
{
    public function test_product_resources_prefer_khmer_when_locale_is_km(): void
    {
        $previousLocale = app()->getLocale();

        try {
            app()->setLocale('km-KH');

            $product = Product::factory()->create([
                'name' => 'English Name',
                'name_km' => 'Khmer Name',
                'description' => 'English Description',
                'description_km' => 'Khmer Description',
                'content' => 'English Content',
                'content_km' => 'Khmer Content',
                'specs' => ['en' => 'spec-en'],
                'specs_km' => ['km' => 'spec-km'],
            ]);

            $showPayload = ProductShowResource::make($product)->resolve();
            $cardPayload = ProductCardResource::make($product)->resolve();

            $this->assertSame('Khmer Name', $showPayload['name']);
            $this->assertSame('Khmer Description', $showPayload['description']);
            $this->assertSame('Khmer Content', $showPayload['content']);
            $this->assertSame(['km' => 'spec-km'], $showPayload['specs']);
            $this->assertSame('Khmer Name', $cardPayload['name']);
            $this->assertSame('Khmer Description', $cardPayload['description']);
        } finally {
            app()->setLocale($previousLocale);
        }
    }

    public function test_product_resources_fall_back_when_khmer_missing(): void
    {
        $previousLocale = app()->getLocale();

        try {
            app()->setLocale('km-KH');

            $product = Product::factory()->create([
                'name' => 'English Name',
                'name_km' => null,
                'description' => 'English Description',
                'description_km' => null,
                'content' => 'English Content',
                'content_km' => null,
                'specs' => ['en' => 'spec-en'],
                'specs_km' => null,
            ]);

            $showPayload = ProductShowResource::make($product)->resolve();
            $cardPayload = ProductCardResource::make($product)->resolve();

            $this->assertSame('English Name', $showPayload['name']);
            $this->assertSame('English Description', $showPayload['description']);
            $this->assertSame('English Content', $showPayload['content']);
            $this->assertSame(['en' => 'spec-en'], $showPayload['specs']);
            $this->assertSame('English Name', $cardPayload['name']);
            $this->assertSame('English Description', $cardPayload['description']);
        } finally {
            app()->setLocale($previousLocale);
        }
    }

    public function test_product_resources_use_english_when_locale_not_khmer(): void
    {
        $previousLocale = app()->getLocale();

        try {
            app()->setLocale('en');

            $product = Product::factory()->create([
                'name' => 'English Name',
                'name_km' => 'Khmer Name',
                'description' => 'English Description',
                'description_km' => 'Khmer Description',
                'content' => 'English Content',
                'content_km' => 'Khmer Content',
                'specs' => ['en' => 'spec-en'],
                'specs_km' => ['km' => 'spec-km'],
            ]);

            $showPayload = ProductShowResource::make($product)->resolve();
            $cardPayload = ProductCardResource::make($product)->resolve();

            $this->assertSame('English Name', $showPayload['name']);
            $this->assertSame('English Description', $showPayload['description']);
            $this->assertSame('English Content', $showPayload['content']);
            $this->assertSame(['en' => 'spec-en'], $showPayload['specs']);
            $this->assertSame('English Name', $cardPayload['name']);
            $this->assertSame('English Description', $cardPayload['description']);
        } finally {
            app()->setLocale($previousLocale);
        }
    }
}
