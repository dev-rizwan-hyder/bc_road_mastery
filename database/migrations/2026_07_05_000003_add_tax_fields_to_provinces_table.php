<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('provinces')) {
            return;
        }

        Schema::table('provinces', function (Blueprint $table) {
            if (! Schema::hasColumn('provinces', 'tax_rate')) {
                $table->decimal('tax_rate', 6, 3)->default(0)->after('slug');
            }

            if (! Schema::hasColumn('provinces', 'tax_label')) {
                $table->string('tax_label', 32)->nullable()->after('tax_rate');
            }
        });

        $rates = [
            'alberta' => ['rate' => 5.000, 'label' => 'GST'],
            'british-columbia' => ['rate' => 12.000, 'label' => 'GST/PST'],
            'manitoba' => ['rate' => 12.000, 'label' => 'GST/RST'],
            'new-brunswick' => ['rate' => 15.000, 'label' => 'HST'],
            'newfoundland-and-labrador' => ['rate' => 15.000, 'label' => 'HST'],
            'northwest-territories' => ['rate' => 5.000, 'label' => 'GST'],
            'nova-scotia' => ['rate' => 15.000, 'label' => 'HST'],
            'nunavut' => ['rate' => 5.000, 'label' => 'GST'],
            'ontario' => ['rate' => 13.000, 'label' => 'HST'],
            'prince-edward-island' => ['rate' => 15.000, 'label' => 'HST'],
            'quebec' => ['rate' => 14.975, 'label' => 'GST/QST'],
            'saskatchewan' => ['rate' => 11.000, 'label' => 'GST/PST'],
            'yukon' => ['rate' => 5.000, 'label' => 'GST'],
        ];

        foreach ($rates as $slug => $tax) {
            DB::table('provinces')
                ->where('slug', $slug)
                ->update([
                    'tax_rate' => $tax['rate'],
                    'tax_label' => $tax['label'],
                ]);
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('provinces')) {
            return;
        }

        $columns = [
            'tax_rate',
            'tax_label',
        ];

        $existing = array_values(array_filter($columns, fn (string $column) => Schema::hasColumn('provinces', $column)));

        if ($existing === []) {
            return;
        }

        Schema::table('provinces', function (Blueprint $table) use ($existing) {
            $table->dropColumn($existing);
        });
    }
};
