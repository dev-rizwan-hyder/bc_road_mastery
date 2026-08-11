<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            if (!Schema::hasColumn('questions', 'option_a')) {
                $table->string('option_a')->nullable()->after('image');
            }
            if (!Schema::hasColumn('questions', 'option_b')) {
                $table->string('option_b')->nullable()->after('option_a');
            }
            if (!Schema::hasColumn('questions', 'option_c')) {
                $table->string('option_c')->nullable()->after('option_b');
            }
            if (!Schema::hasColumn('questions', 'option_d')) {
                $table->string('option_d')->nullable()->after('option_c');
            }
            if (!Schema::hasColumn('questions', 'correct_option')) {
                $table->char('correct_option', 1)->nullable()->after('option_d');
            }
            if (!Schema::hasColumn('questions', 'category')) {
                $table->enum('category', ['rules', 'signs'])->default('rules')->after('correct_option');
            }
            if (!Schema::hasColumn('questions', 'time_seconds')) {
                $table->integer('time_seconds')->default(20)->after('category');
            }
        });
    }

    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            // do not drop columns in down to avoid data loss
        });
    }
};
