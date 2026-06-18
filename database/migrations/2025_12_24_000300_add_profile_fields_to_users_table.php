<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone_country_code', 10)->nullable()->after('email_verified_at');
            $table->string('phone', 50)->nullable()->after('phone_country_code');
            $table->date('date_of_birth')->nullable()->after('phone');
            $table->string('gender', 10)->nullable()->after('date_of_birth');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['phone_country_code', 'phone', 'date_of_birth', 'gender']);
        });
    }
};
