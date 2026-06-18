<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('inventories', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('warehouse_id')->nullable();
            $table->unsignedBigInteger('product_variant_id')->nullable();

            $table->integer('quantity')->default(0);
            $table->integer('sold')->default(0);

            $table->timestamp('created_at')->nullable();
            $table->timestamp('updated_at')->nullable();

            // unique key
            $table->unique(['warehouse_id', 'product_variant_id'], 'uniq_inventory');

        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventories');
    }
};