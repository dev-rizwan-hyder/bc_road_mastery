<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('questions', 'course_id')) {
            Schema::table('questions', function (Blueprint $table) {
                $table->foreignId('course_id')->nullable()->constrained('courses')->onDelete('cascade')->after('time_seconds');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('questions', 'course_id')) {
            Schema::table('questions', function (Blueprint $table) {
                $table->dropForeign(['course_id']);
                $table->dropColumn('course_id');
            });
        }
    }
};
