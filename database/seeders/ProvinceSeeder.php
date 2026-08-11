<?php

namespace Database\Seeders;

use App\Models\Province;
use Illuminate\Database\Seeder;

class ProvinceSeeder extends Seeder
{
    /**
     * BC-only: Seed only British Columbia province to the database.
     */
    public function run(): void
    {
        // Ensure British Columbia province exists with correct tax information
        Province::updateOrCreate(
            ['code' => 'BC'],
            [
                'name' => 'British Columbia',
                'slug' => 'british-columbia',
                'tax_rate' => 12.000,
                'tax_label' => 'GST/PST',
            ]
        );
    }
}
