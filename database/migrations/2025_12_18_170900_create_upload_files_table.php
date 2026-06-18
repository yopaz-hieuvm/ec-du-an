<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('upload_files', function (Blueprint $table) {
            $table->id();
            $table->string('context');
            $table->unsignedBigInteger('context_id');
            $table->enum('type', ['image', 'video']);
            $table->string('original_path')->unique();
            $table->string('processed_thumb_path')->nullable();
            $table->string('processed_medium_path')->nullable();
            $table->string('mime');
            $table->unsignedBigInteger('size');
            $table->enum('status', ['pending', 'done', 'rejected'])->default('pending');
            $table->timestamps();

            $table->index(['context', 'context_id']);
            $table->index(['type', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('upload_files');
    }
};
