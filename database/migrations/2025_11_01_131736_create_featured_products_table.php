<?php

/**
 * Migration: create the featured_products table linking products to spotlight slots.
 */

use App\Models\FeaturedProduct;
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
        Schema::create('featured_products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')
                ->index()
                ->constrained('products')
                ->cascadeOnDelete();
            $table->enum('type', [
                FeaturedProduct::TYPE_FEATURED,
                FeaturedProduct::TYPE_HOT_DEAL,
                FeaturedProduct::TYPE_BEST_SELLER,
                FeaturedProduct::TYPE_TOP_RATED,
            ])
                ->default(FeaturedProduct::TYPE_FEATURED)
                ->index();
            $table->integer('position')->default(0);
            $table->timestamp('started_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('featured_products');
    }
};
