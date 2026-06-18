<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_addresses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();
            $table->string('label')->nullable();
            $table->string('contact_name');
            $table->string('phone', 50);
            $table->string('phone_country_code', 10)->nullable();
            $table->string('email')->nullable();
            $table->unsignedBigInteger('province_id');
            $table->string('province_code', 10)->nullable();
            $table->string('province_name');
            $table->unsignedBigInteger('district_id');
            $table->string('district_code', 10)->nullable();
            $table->string('district_name');
            $table->unsignedBigInteger('commune_id');
            $table->string('commune_code', 10)->nullable();
            $table->string('commune_name');
            $table->string('address_line');
            $table->string('country', 5)->default('KH');
            $table->boolean('is_default')->default(false);
            $table->timestamps();

            $table->foreign('province_id')->references('id')->on('cambodia_provinces');
            $table->foreign('district_id')->references('id')->on('cambodia_districts');
            $table->foreign('commune_id')->references('id')->on('cambodia_communes');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_addresses');
    }
};
