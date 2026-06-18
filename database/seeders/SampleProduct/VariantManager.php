<?php

namespace Database\Seeders\SampleProduct;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\VariantImage;
use Illuminate\Support\Collection;

class VariantManager
{
    /**
     * Sync the curated variants for the sample product.
     *
     * @param  array<int, array<string, mixed>>  $variants
     */
    public function syncVariants(Product $product, array $variants, Definition $definition): Collection
    {
        $retainedSkus = [];
        $records = [];

        foreach ($variants as $variant) {
            $variantDefinition = array_merge([
                'price' => null,
                'old_price' => null,
                'stock' => null,
                'image_url' => null,
                'is_default' => false,
            ], $variant);

            $record = ProductVariant::query()->updateOrCreate(
                [
                    'product_id' => $product->id,
                    'sku' => $variantDefinition['sku'],
                ],
                [
                    'name' => $variantDefinition['name'],
                    'price' => $variantDefinition['price'],
                    'old_price' => $variantDefinition['old_price']
                        ?? $definition->resolveOldPrice($variantDefinition['price']),
                    'stock' => $variantDefinition['stock'],
                    'image_url' => $variantDefinition['image_url'],
                    'is_default' => $variantDefinition['is_default'],
                    'is_active' => true,
                ]
            );

            $retainedSkus[] = $record->sku;
            $records[$record->sku] = $record;
        }

        ProductVariant::query()
            ->where('product_id', $product->id)
            ->whereNotIn('sku', $retainedSkus)
            ->delete();

        return collect($records);
    }

    /**
     * Attach curated galleries for each seeded variant.
     */
    public function syncVariantImages(Collection $variants, array $galleryBySku): void
    {
        if ($variants->isEmpty()) {
            return;
        }

        $variantIds = $variants->pluck('id');
        $rows = [];

        foreach ($variants as $sku => $variant) {
            $colorGallery = $galleryBySku[$sku] ?? null;

            if (empty($colorGallery['images'])) {
                continue;
            }

            foreach (array_values($colorGallery['images']) as $index => $path) {
                $rows[] = [
                    'product_variant_id' => $variant->id,
                    'url' => $path,
                    'alt_text' => sprintf('%s - %s view', $variant->name, $colorGallery['color']),
                    'position' => $index + 1,
                    'is_primary' => $index === 0,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        if (empty($rows)) {
            return;
        }

        VariantImage::query()
            ->whereIn('product_variant_id', $variantIds)
            ->delete();

        VariantImage::query()->insert($rows);
    }
}
