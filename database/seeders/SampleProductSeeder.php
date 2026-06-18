<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\Seller;
use Database\Seeders\SampleProduct\AttributeManager;
use Database\Seeders\SampleProduct\Definition;
use Database\Seeders\SampleProduct\VariantManager;
use Illuminate\Database\Seeder;

class SampleProductSeeder extends Seeder
{
    /**
     * Seed a curated demo product with predictable variants.
     */
    public function run(): void
    {
        $seller = Seller::query()->orderBy('id')->first();
        $category = Category::query()->orderBy('id')->first();

        if (! $seller || ! $category) {
            return;
        }

        $definition = new Definition;
        $attributeManager = new AttributeManager;
        $variantManager = new VariantManager;

        $definitionData = $definition->product();
        $brand = $this->ensureBrand();

        $product = Product::query()->updateOrCreate(
            ['slug' => $definitionData['slug']],
            [
                'seller_id' => $seller->id,
                'brand_id' => $brand?->id,
                'name' => $definitionData['name'],
                'name_km' => $definitionData['name_km'],
                'description' => $definitionData['description'],
                'description_km' => $definitionData['description_km'],
                'content' => $definitionData['content'],
                'content_km' => $definitionData['content_km'],
                'related_product_ids' => $this->relatedProductIds($definitionData['slug']),
                'specs' => $definitionData['specs'] ?? null,
                'specs_km' => $definitionData['specs_km'] ?? null,
                'image_url' => $definitionData['image_url'],
                'type' => $definitionData['type'] ?? 'simple',
                'price' => $definitionData['price'],
                'old_price' => $definitionData['old_price'],
                'stock' => $definitionData['stock'],
                'rate' => $definitionData['rate'],
                'sold' => $definitionData['sold'],
                'reviews_count' => $definitionData['reviews_count'],
                'is_hot' => true,
                'is_active' => true,
            ]
        );

        $product->categories()->syncWithoutDetaching([
            $category->id => ['is_primary' => true],
        ]);

        $colorAttributeId = $attributeManager->ensureColorAttribute($product->id);
        $storageAttributeId = $attributeManager->ensureStorageAttribute($product->id);

        if ($colorAttributeId) {
            $attributeManager->upsertColorValues([$colorAttributeId], $definition->colorOptions());
        }

        if ($storageAttributeId) {
            $attributeManager->upsertStorageValues([$storageAttributeId], $definition->storageOptions());
        }

        $variants = $variantManager->syncVariants($product, $definitionData['variants'], $definition);

        $attributeManager->syncVariantValues(
            variants: $variants,
            productSlug: $definitionData['slug'],
            definition: $definition,
            colorAttributeId: $colorAttributeId,
            storageAttributeId: $storageAttributeId
        );

        $variantManager->syncVariantImages(
            variants: $variants,
            galleryBySku: $definition->variantGalleryMap($definitionData['slug'])
        );
    }

    /**
     * Ensure the Apple brand exists for demo products.
     */
    private function ensureBrand(): ?Brand
    {
        return Brand::query()->updateOrCreate(
            ['slug' => 'apple'],
            [
                'name' => 'Apple',
                'description' => 'Apple Inc. designs cutting-edge consumer electronics like iPhone, iPad, and Mac.',
                'is_active' => true,
            ]
        );
    }

    private function relatedProductIds(string $excludeSlug): array
    {
        return Product::query()
            ->where('slug', '!=', $excludeSlug)
            ->where('is_active', true)
            ->orderBy('id')
            ->limit(6)
            ->pluck('id')
            ->all();
    }

    public static function demoProductConfig(): array
    {
        return Definition::DEMO_PRODUCT;
    }

    public static function demoProductSlug(): ?string
    {
        return Definition::DEMO_PRODUCT['slug'] ?? null;
    }
}
