<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            if (!Schema::hasColumn('courses', 'province_id')) {
                $table->unsignedBigInteger('province_id')->nullable()->after('id');
                $table->index('province_id');
                if (Schema::hasTable('provinces')) {
                    $table->foreign('province_id')->references('id')->on('provinces')->onDelete('set null');
                }
            }
            if (!Schema::hasColumn('courses', 'is_free')) {
                $table->boolean('is_free')->default(true)->after('title');
            }
            // When a course is behind premium lock for users who exhausted free limit
            if (!Schema::hasColumn('courses', 'is_premium_locked')) {
                $table->boolean('is_premium_locked')->default(false)->after('is_free');
            }
            if (!Schema::hasColumn('courses', 'deleted_at')) {
                $table->softDeletes();
            }
        });
    }

    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            if (Schema::hasColumn('courses', 'province_id')) {
                $table->dropForeign(['province_id']);
                $table->dropIndex(['province_id']);
                $table->dropColumn('province_id');
            }
            if (Schema::hasColumn('courses', 'is_free')) {
                $table->dropColumn('is_free');
            }
            if (Schema::hasColumn('courses', 'is_premium_locked')) {
                $table->dropColumn('is_premium_locked');
            }
            if (Schema::hasColumn('courses', 'deleted_at')) {
                $table->dropColumn('deleted_at');
            }
        });
    }
};
