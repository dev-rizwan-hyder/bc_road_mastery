<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('quizzes', function (Blueprint $table) {
            if (! Schema::hasColumn('quizzes', 'access_level')) {
                $table->string('access_level', 16)->default('free')->after('title');
            }
            if (! Schema::hasColumn('quizzes', 'template_key')) {
                $table->string('template_key', 32)->nullable()->after('access_level');
            }
            if (! Schema::hasColumn('quizzes', 'passing_score')) {
                $table->unsignedTinyInteger('passing_score')->default(80)->after('time_limit');
            }
            if (! Schema::hasColumn('quizzes', 'duration_seconds')) {
                $table->unsignedInteger('duration_seconds')->default(360)->after('passing_score');
            }
            if (! Schema::hasColumn('quizzes', 'question_target')) {
                $table->unsignedTinyInteger('question_target')->default(20)->after('duration_seconds');
            }
        });

        Schema::table('attempts', function (Blueprint $table) {
            if (! Schema::hasColumn('attempts', 'time_spent_seconds')) {
                $table->unsignedInteger('time_spent_seconds')->nullable()->after('passed');
            }
            if (! Schema::hasColumn('attempts', 'correct_count')) {
                $table->unsignedSmallInteger('correct_count')->nullable()->after('time_spent_seconds');
            }
            if (! Schema::hasColumn('attempts', 'detail_json')) {
                $table->json('detail_json')->nullable()->after('correct_count');
            }
        });
    }

    public function down(): void
    {
        Schema::table('attempts', function (Blueprint $table) {
            foreach (['detail_json', 'correct_count', 'time_spent_seconds'] as $col) {
                if (Schema::hasColumn('attempts', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::table('quizzes', function (Blueprint $table) {
            foreach (['question_target', 'duration_seconds', 'passing_score', 'template_key', 'access_level'] as $col) {
                if (Schema::hasColumn('quizzes', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
