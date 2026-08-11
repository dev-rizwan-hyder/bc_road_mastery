<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('subscription_tier')->nullable()->after('is_subscribed');
            $table->string('billing_period')->nullable()->after('subscription_tier');
            $table->timestamp('subscription_ends_at')->nullable()->after('billing_period');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['subscription_tier', 'billing_period', 'subscription_ends_at']);
        });
    }
};
