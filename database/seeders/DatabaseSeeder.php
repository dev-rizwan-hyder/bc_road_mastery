<?php

namespace Database\Seeders;

use App\Services\ProvinceQuizTemplateService;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Seed BC province first
        $this->call(ProvinceSeeder::class);

        // Create admin user (will auto-assign BC province via User model)
        User::updateOrCreate(
            ['email' => 'admin@britishcolumbia.ca'],
            [
                'name' => 'Asif',
                'email_verified_at' => now(),
                'password' => Hash::make('12345678'),
                'role' => 'admin',
                'is_blocked' => false,
            ]
        );

        // Run GIFT importer if gift file exists
        if (file_exists(database_path('seeders/questions.gift'))) {
            $this->call(\Database\Seeders\GiftQuestionImporter::class);
        }

        // Sync BC quiz templates and seed questions
        app(ProvinceQuizTemplateService::class)->syncAllProvinces();
        $this->call(QuizQuestionsSeeder::class);
        $this->call(BcFullKnowledgeTestSeeder::class);
    }
}
