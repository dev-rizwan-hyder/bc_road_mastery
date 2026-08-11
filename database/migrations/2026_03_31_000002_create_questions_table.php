<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('questions')) {
            Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained('courses')->onDelete('cascade');
            $table->text('question');
            $table->string('image')->nullable();
            $table->string('option_a');
            $table->string('option_b');
            $table->string('option_c');
            $table->string('option_d');
            $table->char('correct_option', 1); // 'A','B','C','D'
            $table->enum('category', ['rules', 'signs'])->default('rules');
            $table->integer('time_seconds')->default(20);
            $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
