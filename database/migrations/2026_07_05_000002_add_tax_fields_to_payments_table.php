<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('payments')) {
            return;
        }

        Schema::table('payments', function (Blueprint $table) {
            if (! Schema::hasColumn('payments', 'subtotal_amount')) {
                $table->decimal('subtotal_amount', 10, 2)->nullable()->after('amount');
            }

            if (! Schema::hasColumn('payments', 'tax_amount')) {
                $table->decimal('tax_amount', 10, 2)->default(0)->after('subtotal_amount');
            }

            if (! Schema::hasColumn('payments', 'tax_rate')) {
                $table->decimal('tax_rate', 6, 3)->default(0)->after('tax_amount');
            }

            if (! Schema::hasColumn('payments', 'tax_label')) {
                $table->string('tax_label', 32)->nullable()->after('tax_rate');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('payments')) {
            return;
        }

        $columns = [
            'subtotal_amount',
            'tax_amount',
            'tax_rate',
            'tax_label',
        ];

        $existing = array_values(array_filter($columns, fn (string $column) => Schema::hasColumn('payments', $column)));

        if ($existing === []) {
            return;
        }

        Schema::table('payments', function (Blueprint $table) use ($existing) {
            $table->dropColumn($existing);
        });
    }
};
