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
        Schema::table('province_books', function (Blueprint $table) {
            $table->string('cheatsheet_file_path')->nullable()->after('cover_file_size');
            $table->string('cheatsheet_original_filename')->nullable()->after('cheatsheet_file_path');
            $table->string('cheatsheet_mime_type')->nullable()->after('cheatsheet_original_filename');
            $table->unsignedBigInteger('cheatsheet_file_size')->nullable()->after('cheatsheet_mime_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('province_books', function (Blueprint $table) {
            $table->dropColumn([
                'cheatsheet_file_size',
                'cheatsheet_mime_type',
                'cheatsheet_original_filename',
                'cheatsheet_file_path',
            ]);
        });
    }
};
