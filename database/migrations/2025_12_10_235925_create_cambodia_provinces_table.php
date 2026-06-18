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
        Schema::create('cambodia_provinces', function (Blueprint $table) {
            $table->id();
            $table->string('province_code')->unique();
            $table->string('province_en');
            $table->string('province_kh');
            $table->unsignedSmallInteger('row_number')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cambodia_provinces');
    }
};
