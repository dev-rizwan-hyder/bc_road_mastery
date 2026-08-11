<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('province_books', function (Blueprint $table) {
            $table->string('cover_image_path')->nullable()->after('file_size');
            $table->string('cover_original_filename')->nullable()->after('cover_image_path');
            $table->string('cover_mime_type')->nullable()->after('cover_original_filename');
            $table->unsignedBigInteger('cover_file_size')->nullable()->after('cover_mime_type');
        });
    }

    public function down(): void
    {
        Schema::table('province_books', function (Blueprint $table) {
            $table->dropColumn([
                'cover_file_size',
                'cover_mime_type',
                'cover_original_filename',
                'cover_image_path',
            ]);
        });
    }
};
