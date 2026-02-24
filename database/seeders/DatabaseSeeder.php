<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Crear usuario admin
        User::create([
            'name' => 'Emiliano',
            'email' => 'ashraahx@gmail.com',
            'password' => Hash::make('SAM250304'),
            'role' => 'admin',
            'status' => 'online',
            'last_activity_at' => now(),
            'current_ip' => '127.0.0.1',
        ]);

        // Crear usuario regular
        User::create([
            'name' => 'Veterinario',
            'email' => 'vet@example.com',
            'password' => Hash::make('password123'),
            'role' => 'user',
            'status' => 'online',
            'last_activity_at' => now(),
            'current_ip' => '127.0.0.1',
        ]);

        // Crear animales de prueba
        $animals = [
            ['ear_number' => 'ART001', 'sex' => 'F', 'birth_date' => now()->subMonths(18), 'birth_weight' => 35, 'weaning_weight' => 85, 'one_year_weight' => 250, 'current_weight' => 380, 'current_weight_date' => now(), 'status' => 'active'],
            ['ear_number' => 'ART002', 'sex' => 'M', 'birth_date' => now()->subMonths(24), 'birth_weight' => 38, 'weaning_weight' => 90, 'one_year_weight' => 280, 'current_weight' => 420, 'current_weight_date' => now(), 'status' => 'active'],
            ['ear_number' => 'ART003', 'sex' => 'F', 'birth_date' => now()->subMonths(12), 'birth_weight' => 32, 'weaning_weight' => 80, 'one_year_weight' => 245, 'current_weight' => 350, 'current_weight_date' => now(), 'status' => 'active'],
            ['ear_number' => 'ART004', 'sex' => 'F', 'birth_date' => now()->subMonths(36), 'birth_weight' => 36, 'weaning_weight' => 88, 'one_year_weight' => 270, 'current_weight' => 450, 'current_weight_date' => now(), 'status' => 'active'],
            ['ear_number' => 'ART005', 'sex' => 'M', 'birth_date' => now()->subMonths(6), 'birth_weight' => 34, 'weaning_weight' => 82, 'one_year_weight' => null, 'current_weight' => 120, 'current_weight_date' => now(), 'status' => 'active'],
        ];

        foreach ($animals as $animalData) {
            $animal = Animal::create($animalData);

            // Health
            HealthRecord::create(['animal_id' => $animal->id, 'record_date' => now()->subMonths(0), 'type' => 'vaccine', 'medication_name' => 'Foot and Mouth Vaccine', 'cost' => 2500, 'next_dose_date' => now()->addMonths(6), 'notes' => 'Applied correctly']);
            HealthRecord::create(['animal_id' => $animal->id, 'record_date' => now()->subMonths(3), 'type' => 'dewormer', 'medication_name' => 'Ivermectin', 'cost' => 1800, 'next_dose_date' => now()->addMonths(3), 'notes' => 'Animal in good condition']);
            HealthRecord::create(['animal_id' => $animal->id, 'record_date' => now()->subMonths(6), 'type' => 'treatment', 'medication_name' => 'Antibiotic', 'cost' => 3500, 'notes' => 'Treatment completed']);

            // Feed
            FeedRecord::create(['animal_id' => $animal->id, 'feed_type' => 'Concentrate', 'quantity_kg' => 5, 'cost' => 2500, 'record_date' => now()->subDays(0)]);
            FeedRecord::create(['animal_id' => $animal->id, 'feed_type' => 'Forage', 'quantity_kg' => 15, 'cost' => 1500, 'record_date' => now()->subDays(5)]);
            FeedRecord::create(['animal_id' => $animal->id, 'feed_type' => 'Supplement', 'quantity_kg' => 2, 'cost' => 3000, 'record_date' => now()->subDays(10)]);
            FeedRecord::create(['animal_id' => $animal->id, 'feed_type' => 'Grain', 'quantity_kg' => 3, 'cost' => 1800, 'record_date' => now()->subDays(15)]);
            FeedRecord::create(['animal_id' => $animal->id, 'feed_type' => 'Balanced Feed', 'quantity_kg' => 4, 'cost' => 4000, 'record_date' => now()->subDays(20)]);
        }

        $this->command->info('✅ Database seeded!');
        $this->command->newLine();
        $this->command->info('👤 Admin: ashraahx@gmail.com / SAM250304');
        $this->command->info('👤 User: vet@example.com / password123');
        $this->command->info('🐄 Animals: 5 | ✅ Health: 15 | 🍃️ Feed: 25');
    }
}
