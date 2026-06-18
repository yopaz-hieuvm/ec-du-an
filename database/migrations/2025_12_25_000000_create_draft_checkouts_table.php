<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('draft_checkouts', function (Blueprint $table) {
            $table->id();
            $table->string('draft_type', 32)->default('cart'); // cart | instant
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('token')->nullable()->index();
            $table->string('status', 32)->default('active')->index(); // active | checked_out | expired
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('draft_checkouts');
    }
};
