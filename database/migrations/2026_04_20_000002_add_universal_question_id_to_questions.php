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
        Schema::table('questions', function (Blueprint $table) {
            $table->unsignedBigInteger('universal_question_id')->nullable()->after('id');
            $table->boolean('is_universal')->default(false)->after('universal_question_id');
            $table->index('universal_question_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->dropIndex(['universal_question_id']);
            $table->dropColumn(['universal_question_id', 'is_universal']);
        });
    }
};
