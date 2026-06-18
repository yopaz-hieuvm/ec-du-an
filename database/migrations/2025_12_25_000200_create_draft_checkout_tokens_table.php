<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('draft_checkout_tokens', function (Blueprint $table) {
            $table->id();
            $table->foreignId('draft_checkout_id')
                ->constrained('draft_checkouts')
                ->cascadeOnDelete();
            $table->string('token')->unique();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamp('used_at')->nullable()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('draft_checkout_tokens');
    }
};
