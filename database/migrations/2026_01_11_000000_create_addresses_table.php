<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('addresses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();
            $table->string('name');
            $table->string('email')->nullable();
            $table->string('phone', 50);
            $table->string('phone_country_code', 10)->nullable();
            $table->string('country', 5)->default('KH');
            $table->string('city')->nullable();
            $table->string('district')->nullable();
            $table->string('precinct')->nullable();
            $table->string('address');
            $table->text('full_address')->nullable();
            $table->enum('type', ['home', 'office'])->default('home');
            $table->boolean('is_default')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('addresses');
    }
};
