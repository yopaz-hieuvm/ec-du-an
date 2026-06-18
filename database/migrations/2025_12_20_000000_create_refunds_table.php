<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('refunds', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')
                ->constrained('payments')
                ->cascadeOnDelete();
            $table->string('status', 32)->default('pending')->index();
            $table->unsignedBigInteger('amount')->default(0);
            $table->string('reason')->nullable();
            $table->json('raw_response')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();
        });

        Schema::create('refund_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('refund_id')
                ->constrained('refunds')
                ->cascadeOnDelete();
            $table->foreignId('seller_order_id')
                ->constrained('seller_orders')
                ->cascadeOnDelete();
            $table->foreignId('seller_order_item_id')
                ->nullable()
                ->constrained('seller_order_items')
                ->nullOnDelete();
            $table->unsignedBigInteger('amount')->default(0);
            $table->json('meta')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('refund_items');
        Schema::dropIfExists('refunds');
    }
};
