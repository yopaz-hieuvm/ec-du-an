<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('draft_checkout_items', function (Blueprint $table) {
            $table->foreignId('cart_item_id')
                ->nullable()
                ->after('draft_checkout_id')
                ->constrained('cart_items')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('draft_checkout_items', function (Blueprint $table) {
            $table->dropConstrainedForeignId('cart_item_id');
        });
    }
};
