<?php

/**
 * Migration: create the categories table storing hierarchical catalog data.
 */

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Kalnoy\Nestedset\NestedSet;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('name_km')->nullable();
            $table->string('slug')->unique();
            $table->string('icon')->nullable();
            $table->string('image_url')->nullable();
            $table->text('description')->nullable();
            $table->text('description_km')->nullable();
            $table->string('meta_title')->nullable();
            $table->string('meta_title_km')->nullable();
            $table->text('meta_description')->nullable();
            $table->text('meta_description_km')->nullable();
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('display_order')->default(0);
            NestedSet::columns($table);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
