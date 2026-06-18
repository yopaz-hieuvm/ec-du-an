<?php

namespace Database\Seeders\SampleProduct;

use App\Models\ProductAttribute;
use App\Models\ProductAttributeValue;
use App\Models\ProductVariantValue;
use Illuminate\Support\Collection;

class AttributeManager
{
    /**
     * Ensure the product has a Color attribute before seeding values.
     */
    public function ensureColorAttribute(int $productId): ?int
    {
        $attribute = ProductAttribute::query()->updateOrCreate(
            [
                'product_id' => $productId,
                'code' => 'color',
            ],
            [
                'name' => 'Color',
                'name_km' => null,
                'is_visual' => true,
            ]
        );

        return $attribute->id ?? null;
    }

    /**
     * Ensure the product has a Storage attribute before seeding values.
     */
    public function ensureStorageAttribute(int $productId): ?int
    {
        $attribute = ProductAttribute::query()->updateOrCreate(
            [
                'product_id' => $productId,
                'code' => 'storage',
            ],
            [
                'name' => 'Storage Capacity',
                'name_km' => null,
                'is_visual' => false,
            ]
        );

        return $attribute->id ?? null;
    }

    /**
     * Upsert color swatches for the given attributes.
     */
    public function upsertColorValues(array $attributeIds, array $colorOptions): void
    {
        $rows = [];

        foreach ($attributeIds as $attributeId) {
            foreach ($colorOptions as $option) {
                $rows[] = [
                    'product_attribute_id' => $attributeId,
                    'value' => $option['label'],
                    'hex_code' => $option['value'],
                    'image_url' => null,
                    'name_km' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        if (empty($rows)) {
            return;
        }

        ProductAttributeValue::query()->upsert(
            $rows,
            ['product_attribute_id', 'value'],
            ['hex_code', 'image_url', 'updated_at']
        );
    }

    /**
     * Upsert storage options for the given attributes.
     */
    public function upsertStorageValues(array $attributeIds, array $storageOptions): void
    {
        $rows = [];

        foreach ($attributeIds as $attributeId) {
            foreach ($storageOptions as $option) {
                $rows[] = [
                    'product_attribute_id' => $attributeId,
                    'value' => $option['label'],
                    'hex_code' => null,
                    'image_url' => null,
                    'name_km' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        if (empty($rows)) {
            return;
        }

        ProductAttributeValue::query()->upsert(
            $rows,
            ['product_attribute_id', 'value'],
            ['hex_code', 'image_url', 'updated_at']
        );
    }

    /**
     * Link variants to their color and storage attribute values.
     */
    public function syncVariantValues(
        Collection $variants,
        string $productSlug,
        Definition $definition,
        ?int $colorAttributeId,
        ?int $storageAttributeId
    ): void {
        if (! $colorAttributeId || ! $storageAttributeId) {
            return;
        }

        $colorValues = ProductAttributeValue::query()
            ->where('product_attribute_id', $colorAttributeId)
            ->pluck('id', 'value');

        $storageValues = ProductAttributeValue::query()
            ->where('product_attribute_id', $storageAttributeId)
            ->pluck('id', 'value');

        if ($colorValues->isEmpty() || $storageValues->isEmpty()) {
            return;
        }

        if ($variants->isEmpty()) {
            return;
        }

        $rows = [];

        foreach ($definition->colorOptions() as $color) {
            foreach ($definition->storageOptions() as $storage) {
                $sku = $definition->variantSku($productSlug, $color['label'], $storage['label']);
                $variant = $variants->get($sku);

                if (! $variant) {
                    continue;
                }

                $colorId = $colorValues[$color['label']] ?? null;
                $storageId = $storageValues[$storage['label']] ?? null;

                if (! $colorId || ! $storageId) {
                    continue;
                }

                $rows[] = [
                    'product_variant_id' => $variant->id,
                    'product_attribute_value_id' => $colorId,
                ];

                $rows[] = [
                    'product_variant_id' => $variant->id,
                    'product_attribute_value_id' => $storageId,
                ];
            }
        }

        if (empty($rows)) {
            return;
        }

        ProductVariantValue::query()
            ->whereIn('product_variant_id', $variants->pluck('id'))
            ->delete();

        ProductVariantValue::query()->upsert(
            $rows,
            ['product_variant_id', 'product_attribute_value_id']
        );
    }
}
