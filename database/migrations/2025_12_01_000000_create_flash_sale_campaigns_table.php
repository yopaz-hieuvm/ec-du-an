<?php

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
        Schema::create('flash_sale_campaigns', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->string('name');
            $table->string('slug')->unique();
            $table->timestamp('start_at');
            $table->timestamp('end_at');
            $table->enum('status', ['draft', 'active', 'ended'])->default('draft');
            $table->enum('discount_type', ['percent', 'fixed'])->nullable();
            $table->unsignedBigInteger('discount_value')->nullable();
            $table->string('background_image')->nullable();
            $table->string('side_banner')->nullable();
            $table->string('top_banner')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->integer('priority')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('flash_sale_campaigns');
    }
};
