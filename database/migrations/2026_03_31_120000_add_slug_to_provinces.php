<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        if (! Schema::hasColumn('provinces', 'slug')) {
            Schema::table('provinces', function (Blueprint $table) {
                $table->string('slug')->nullable()->after('name')->index();
            });
        }
    }

    public function down()
    {
        if (Schema::hasColumn('provinces', 'slug')) {
            Schema::table('provinces', function (Blueprint $table) {
                $table->dropColumn('slug');
            });
        }
    }
};
