<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('checkout_addresses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('checkout_id')
                ->constrained('checkouts')
                ->cascadeOnDelete();
            $table->unsignedBigInteger('province_id');
            $table->string('province_name');
            $table->unsignedBigInteger('district_id');
            $table->string('district_name');
            $table->unsignedBigInteger('commune_id');
            $table->string('commune_name');
            $table->string('address_line');
            $table->string('country', 5)->default('KH');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('checkout_addresses');
    }
};
