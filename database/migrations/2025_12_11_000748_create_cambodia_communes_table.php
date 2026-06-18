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
        Schema::create('cambodia_communes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('province_id')
                ->nullable()
                ->constrained('cambodia_provinces')
                ->nullOnDelete();
            $table->foreignId('district_id')
                ->nullable()
                ->constrained('cambodia_districts')
                ->nullOnDelete();
            $table->string('province_code')->index();
            $table->string('district_code')->index();
            $table->string('commune_code')->unique();
            $table->string('commune_en');
            $table->string('commune_kh');
            $table->unsignedSmallInteger('row_number')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cambodia_communes');
    }
};
