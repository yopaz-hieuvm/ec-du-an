<?php

namespace Tests\Unit;

use App\Models\CompareList;
use App\Models\Product;
use App\Models\ProductVariant;
use Tests\TestCase;

class CompareListTest extends TestCase
{
    public function test_add_variant_does_not_duplicate_items(): void
    {
        $list = CompareList::factory()->create();
        $variant = ProductVariant::factory()->create();

        $itemOne = $list->addVariant($variant);
        $itemTwo = $list->addVariant($variant);

        $this->assertSame($itemOne->id, $itemTwo->id);
        $this->assertDatabaseCount('compare_items', 1);
        $this->assertDatabaseHas('compare_items', [
            'compare_list_id' => $list->id,
            'product_variant_id' => $variant->id,
        ]);
    }

    public function test_add_product_prefers_default_variant(): void
    {
        $list = CompareList::factory()->create();
        $product = Product::factory()->create();
        $defaultVariant = ProductVariant::factory()->create([
            'product_id' => $product->id,
            'is_default' => true,
        ]);

        $list->addProduct($product);

        $this->assertDatabaseHas('compare_items', [
            'compare_list_id' => $list->id,
            'product_variant_id' => $defaultVariant->id,
        ]);
    }

    public function test_add_product_records_product_when_no_active_variant(): void
    {
        $list = CompareList::factory()->create();
        $product = Product::factory()->create();
        ProductVariant::factory()->create([
            'product_id' => $product->id,
            'is_default' => false,
        ]);

        $list->addProduct($product);

        $this->assertDatabaseHas('compare_items', [
            'compare_list_id' => $list->id,
            'product_id' => $product->id,
            'product_variant_id' => null,
        ]);
    }

    public function test_scope_active_filters_inactive_lists(): void
    {
        CompareList::factory()->create(['is_active' => true]);
        CompareList::factory()->create(['is_active' => false]);

        $this->assertCount(1, CompareList::active()->get());
    }

    public function test_items_append_to_end_after_removal(): void
    {
        $list = CompareList::factory()->create();
        $variantA = ProductVariant::factory()->create();
        $variantB = ProductVariant::factory()->create();
        $variantC = ProductVariant::factory()->create();
        $variantD = ProductVariant::factory()->create();

        $list->addVariant($variantA);
        $list->addVariant($variantB);
        $list->addVariant($variantC);

        $list->items()->where('product_variant_id', $variantB->id)->delete();

        $list->addVariant($variantD);

        $order = $list->items()->pluck('product_variant_id')->toArray();

        $this->assertSame(
            [$variantA->id, $variantC->id, $variantD->id],
            $order
        );
    }
}
