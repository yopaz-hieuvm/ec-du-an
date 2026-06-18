<?php

/**
 * Migration: create product_attributes table for per-product option definitions.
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
        Schema::create('product_attributes', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('product_id')->index();
            $table->string('name', 150);
            $table->string('code', 150);
            $table->boolean('is_visual')->default(false);
            $table->unsignedBigInteger('visual_product_id')
                ->nullable()
                ->storedAs('case when is_visual = true then product_id end');
            $table->timestamps();

            $table->unique(['product_id', 'code']);
            $table->unique('visual_product_id', 'product_attributes_visual_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('product_attributes', function (Blueprint $table) {
            $table->dropUnique('product_attributes_visual_unique');
            $table->dropUnique(['product_id', 'code']);
            $table->dropColumn('visual_product_id');
        });

        Schema::dropIfExists('product_attributes');
    }
};
