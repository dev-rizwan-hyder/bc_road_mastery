<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('courses') || ! Schema::hasTable('provinces') || ! Schema::hasColumn('courses', 'province_id')) {
            return;
        }

        $database = DB::getDatabaseName();
        $existingConstraint = DB::table('information_schema.TABLE_CONSTRAINTS')
            ->where('CONSTRAINT_SCHEMA', $database)
            ->where('TABLE_NAME', 'courses')
            ->where('CONSTRAINT_NAME', 'courses_province_id_foreign')
            ->where('CONSTRAINT_TYPE', 'FOREIGN KEY')
            ->exists();

        if ($existingConstraint) {
            return;
        }

        Schema::table('courses', function (Blueprint $table) {
            $table->foreign('province_id')->references('id')->on('provinces')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('courses')) {
            return;
        }

        $database = DB::getDatabaseName();
        $existingConstraint = DB::table('information_schema.TABLE_CONSTRAINTS')
            ->where('CONSTRAINT_SCHEMA', $database)
            ->where('TABLE_NAME', 'courses')
            ->where('CONSTRAINT_NAME', 'courses_province_id_foreign')
            ->where('CONSTRAINT_TYPE', 'FOREIGN KEY')
            ->exists();

        if (! $existingConstraint) {
            return;
        }

        Schema::table('courses', function (Blueprint $table) {
            $table->dropForeign('courses_province_id_foreign');
        });
    }
};