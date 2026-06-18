<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('draft_checkouts', function (Blueprint $table) {
            $table->string('base_currency', 3)->nullable()->after('status');
            $table->unsignedBigInteger('preview_grand_total_base')->nullable()->after('base_currency');
            $table->string('preview_display_currency', 3)->nullable()->after('preview_grand_total_base');
            $table->decimal('preview_display_exchange_rate', 20, 10)->nullable()->after('preview_display_currency');
            $table->decimal('preview_display_grand_total', 20, 4)->nullable()->after('preview_display_exchange_rate');
        });

        Schema::table('checkouts', function (Blueprint $table) {
            $table->string('base_currency', 3)->default('USD')->after('currency');
            $table->unsignedBigInteger('grand_total_base')->default(0)->after('base_currency');
            $table->string('display_currency', 3)->default('USD')->after('grand_total_base');
            $table->decimal('display_exchange_rate', 20, 10)->default(1)->after('display_currency');
            $table->decimal('display_grand_total', 20, 4)->default(0)->after('display_exchange_rate');
        });

        Schema::table('seller_orders', function (Blueprint $table) {
            $table->string('base_currency', 3)->default('USD')->after('currency');
            $table->unsignedBigInteger('total_base_amount')->default(0)->after('base_currency');
            $table->string('display_currency', 3)->default('USD')->after('total_base_amount');
            $table->decimal('display_exchange_rate', 20, 10)->default(1)->after('display_currency');
            $table->decimal('display_total_amount', 20, 4)->default(0)->after('display_exchange_rate');
        });
    }

    public function down(): void
    {
        Schema::table('draft_checkouts', function (Blueprint $table) {
            $table->dropColumn([
                'base_currency',
                'preview_grand_total_base',
                'preview_display_currency',
                'preview_display_exchange_rate',
                'preview_display_grand_total',
            ]);
        });

        Schema::table('checkouts', function (Blueprint $table) {
            $table->dropColumn([
                'base_currency',
                'grand_total_base',
                'display_currency',
                'display_exchange_rate',
                'display_grand_total',
            ]);
        });

        Schema::table('seller_orders', function (Blueprint $table) {
            $table->dropColumn([
                'base_currency',
                'total_base_amount',
                'display_currency',
                'display_exchange_rate',
                'display_total_amount',
            ]);
        });
    }
};
