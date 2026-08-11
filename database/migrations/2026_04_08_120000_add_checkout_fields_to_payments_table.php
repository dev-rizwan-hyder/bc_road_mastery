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
            if (! Schema::hasColumn('payments', 'status')) {
                $table->string('status', 32)->nullable()->after('reference');
            }

            if (! Schema::hasColumn('payments', 'plan_handle')) {
                $table->string('plan_handle')->nullable()->after('status');
            }

            if (! Schema::hasColumn('payments', 'plan_name')) {
                $table->string('plan_name')->nullable()->after('plan_handle');
            }

            if (! Schema::hasColumn('payments', 'billing_period')) {
                $table->string('billing_period', 32)->nullable()->after('plan_name');
            }

            if (! Schema::hasColumn('payments', 'province_name')) {
                $table->string('province_name')->nullable()->after('billing_period');
            }

            if (! Schema::hasColumn('payments', 'contact_email')) {
                $table->string('contact_email')->nullable()->after('province_name');
            }

            if (! Schema::hasColumn('payments', 'contact_phone')) {
                $table->string('contact_phone')->nullable()->after('contact_email');
            }

            if (! Schema::hasColumn('payments', 'shipping_full_name')) {
                $table->string('shipping_full_name')->nullable()->after('contact_phone');
            }

            if (! Schema::hasColumn('payments', 'shipping_address_line_1')) {
                $table->string('shipping_address_line_1')->nullable()->after('shipping_full_name');
            }

            if (! Schema::hasColumn('payments', 'shipping_address_line_2')) {
                $table->string('shipping_address_line_2')->nullable()->after('shipping_address_line_1');
            }

            if (! Schema::hasColumn('payments', 'shipping_city')) {
                $table->string('shipping_city')->nullable()->after('shipping_address_line_2');
            }

            if (! Schema::hasColumn('payments', 'shipping_region')) {
                $table->string('shipping_region')->nullable()->after('shipping_city');
            }

            if (! Schema::hasColumn('payments', 'shipping_postal_code')) {
                $table->string('shipping_postal_code')->nullable()->after('shipping_region');
            }

            if (! Schema::hasColumn('payments', 'shipping_country')) {
                $table->string('shipping_country')->nullable()->after('shipping_postal_code');
            }

            if (! Schema::hasColumn('payments', 'billing_same_as_shipping')) {
                $table->boolean('billing_same_as_shipping')->default(true)->after('shipping_country');
            }

            if (! Schema::hasColumn('payments', 'billing_full_name')) {
                $table->string('billing_full_name')->nullable()->after('billing_same_as_shipping');
            }

            if (! Schema::hasColumn('payments', 'billing_address_line_1')) {
                $table->string('billing_address_line_1')->nullable()->after('billing_full_name');
            }

            if (! Schema::hasColumn('payments', 'billing_address_line_2')) {
                $table->string('billing_address_line_2')->nullable()->after('billing_address_line_1');
            }

            if (! Schema::hasColumn('payments', 'billing_city')) {
                $table->string('billing_city')->nullable()->after('billing_address_line_2');
            }

            if (! Schema::hasColumn('payments', 'billing_region')) {
                $table->string('billing_region')->nullable()->after('billing_city');
            }

            if (! Schema::hasColumn('payments', 'billing_postal_code')) {
                $table->string('billing_postal_code')->nullable()->after('billing_region');
            }

            if (! Schema::hasColumn('payments', 'billing_country')) {
                $table->string('billing_country')->nullable()->after('billing_postal_code');
            }

            if (! Schema::hasColumn('payments', 'payment_link_url')) {
                $table->text('payment_link_url')->nullable()->after('billing_country');
            }

            if (! Schema::hasColumn('payments', 'access_expires_at')) {
                $table->timestamp('access_expires_at')->nullable()->after('payment_link_url');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('payments')) {
            return;
        }

        $columns = [
            'status',
            'plan_handle',
            'plan_name',
            'billing_period',
            'province_name',
            'contact_email',
            'contact_phone',
            'shipping_full_name',
            'shipping_address_line_1',
            'shipping_address_line_2',
            'shipping_city',
            'shipping_region',
            'shipping_postal_code',
            'shipping_country',
            'billing_same_as_shipping',
            'billing_full_name',
            'billing_address_line_1',
            'billing_address_line_2',
            'billing_city',
            'billing_region',
            'billing_postal_code',
            'billing_country',
            'payment_link_url',
            'access_expires_at',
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