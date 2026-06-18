<?php

/**
 * Migration: create product_attribute_values table storing option choices.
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
        Schema::create('product_attribute_values', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('product_attribute_id')->index();
            $table->string('value', 150);
            $table->string('hex_code', 7)->nullable();
            $table->string('image_url', 255)->nullable();
            $table->timestamps();

            $table->unique(['product_attribute_id', 'value']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('product_attribute_values', function (Blueprint $table) {
            $table->dropUnique(['product_attribute_id', 'value']);
            $table->dropColumn(['hex_code', 'image_url']);
        });

        Schema::dropIfExists('product_attribute_values');
    }
};
