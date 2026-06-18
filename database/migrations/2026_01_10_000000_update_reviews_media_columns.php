<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            if (Schema::hasColumn('reviews', 'video_url')) {
                $table->dropColumn('video_url');
            }

            if (! Schema::hasColumn('reviews', 'video_id')) {
                $table->foreignId('video_id')
                    ->nullable()
                    ->after('gallery')
                    ->constrained('upload_files')
                    ->nullOnDelete();
            }
        });
    }

    public function down(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            if (Schema::hasColumn('reviews', 'video_id')) {
                $table->dropForeign(['video_id']);
                $table->dropColumn('video_id');
            }

            if (! Schema::hasColumn('reviews', 'video_url')) {
                $table->string('video_url', 255)->nullable()->after('gallery');
            }
        });
    }
};
