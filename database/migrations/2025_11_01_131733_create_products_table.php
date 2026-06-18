<?php

/**
 * Migration: create the products table storing seller catalog items.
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
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')
                ->index()
                ->constrained('sellers')
                ->cascadeOnDelete();
            $table->string('name', 255);
            $table->string('name_km', 255)->nullable();
            $table->string('slug', 255)->index();
            $table->text('description')->nullable();
            $table->text('description_km')->nullable();
            $table->text('content')->nullable();
            $table->text('content_km')->nullable();
            $table->string('image_url', 255)->nullable();
            $table->enum('type', ['simple', 'variable'])
                ->default('simple')
                ->index();
            $table->unsignedBigInteger('price');
            $table->unsignedBigInteger('old_price')->nullable();
            $table->integer('stock')->default(0);
            $table->decimal('rate', 3, 2)->default(0);
            $table->unsignedBigInteger('sold')->default(0);
            $table->unsignedInteger('reviews_count')->default(0);
            $table->boolean('is_active')->default(true)->index();
            $table->boolean('is_hot')->default(false)->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
