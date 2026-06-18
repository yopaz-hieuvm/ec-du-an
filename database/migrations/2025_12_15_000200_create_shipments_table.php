<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_order_id')
                ->constrained('seller_orders')
                ->cascadeOnDelete();
            $table->string('provider');
            $table->string('service_code')->nullable();
            $table->unsignedBigInteger('fee')->default(0);
            $table->string('tracking_code')->nullable()->index();
            $table->string('status')->nullable();
            $table->json('raw_request')->nullable();
            $table->json('raw_response')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shipments');
    }
};
