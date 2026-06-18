<?php

/**
 * Migration: create product_variant_values pivot table linking variants and attribute values.
 */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('product_variant_values', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('product_variant_id')->index();
            $table->unsignedBigInteger('product_attribute_value_id')->index();

            $table->unique(
                ['product_variant_id', 'product_attribute_value_id'],
                'product_variant_value_unique'
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('product_variant_values', function (Blueprint $table) {
            $table->dropUnique('product_variant_value_unique');
        });

        Schema::dropIfExists('product_variant_values');
    }
};
