<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use App\Models\MilkRecord;
use App\Models\ReproductiveRecord;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class AnimalsPhase1Seeder extends Seeder
{
    public function run(): void
    {
        Schema::disableForeignKeyConstraints();

        // Limpiar tabla de animales y registros relacionados
        DB::statement('TRUNCATE TABLE health_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE feed_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE milk_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE reproductive_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE animals RESTART IDENTITY CASCADE;');

        Schema::enableForeignKeyConstraints();

        $statuses = ['active', 'sold', 'deceased'];
        $sexes = ['M', 'F'];
        $feedTypes = ['Alfalfa', 'Concentrado', 'Ensilaje', 'Heno', 'Grano', 'Paja'];
        $healthTypes = ['vaccine', 'treatment', 'dewormer', 'vitamin'];
        $medicationMap = [
            'vaccine' => 'Vacuna contra Fiebre Aftosa',
            'treatment' => 'Antibiótico (Oxitetraciclina)',
            'dewormer' => 'Desparasitante (Albendazol)',
            'vitamin' => 'Vitaminas A, D, E',
        ];

        $breeds = ['Angus', 'Brahman', 'Brahman x Angus', 'Hereford', 'Charolais', 'Simmental', 'Guernsey', 'Jersey', 'Holstein'];
        $purposes = ['meat', 'dairy', 'dual_purpose'];

        for ($i = 1; $i <= 10; $i++) {
            $birthDate = Carbon::now()->subMonths(rand(6, 36));
            $sex = $sexes[array_rand($sexes)];
            $status = $statuses[array_rand($statuses)];
            $earNumber = 'EAR' . str_pad($i, 5, '0', STR_PAD_LEFT);
            $breed = $breeds[array_rand($breeds)];
            $purpose = $purposes[array_rand($purposes)];

            $animal = Animal::create([
                'ear_number' => $earNumber,
                'sex' => $sex,
                'breed' => $breed,
                'purpose' => $purpose,
                'birth_date' => $birthDate,
                'birth_weight' => rand(35, 50),
                'weaning_weight' => rand(140, 180),
                'weaning_age_days' => rand(150, 210),
                'one_year_weight' => rand(300, 400),
                'current_weight' => rand(400, 650),
                'current_weight_date' => now(),
                'daily_weight_gain' => (float) number_format(rand(50, 150) / 100, 2),
                'status' => $status,
                'reason_for_removal' => $status !== 'active' ? 'Venta para abasto' : null,
                'father_id' => $i > 1 ? rand(1, $i - 1) : null,
                'mother_id' => $i > 2 ? rand(1, $i - 2) : null,
                'mating_date' => $sex === 'F' && rand(0, 1) === 1 ? Carbon::now()->subMonths(rand(1, 6)) : null,
                'insemination_date' => $sex === 'F' && rand(0, 1) === 1 ? Carbon::now()->subMonths(rand(2, 8)) : null,
                'calving_date' => $sex === 'F' && rand(0, 1) === 1 ? Carbon::now()->addMonths(rand(1, 3)) : null,
            ]);

            // Registros de salud: 2-4 por animal
            for ($j = 0; $j < rand(2, 4); $j++) {
                $healthType = $healthTypes[array_rand($healthTypes)];
                HealthRecord::create([
                    'animal_id' => $animal->id,
                    'record_date' => now()->subDays(rand(1, 180)),
                    'type' => $healthType,
                    'medication_name' => $medicationMap[$healthType],
                    'next_dose_date' => now()->addMonths(rand(1, 6)),
                    'cost' => rand(50, 300),
                    'notes' => 'Registro de rutina',
                ]);
            }

            // Registros de alimentación: 2-5 por animal
            for ($k = 0; $k < rand(2, 5); $k++) {
                FeedRecord::create([
                    'animal_id' => $animal->id,
                    'record_date' => now()->subDays(rand(1, 180)),
                    'feed_type' => $feedTypes[array_rand($feedTypes)],
                    'quantity_kg' => number_format(rand(5, 25), 2),
                    'cost' => rand(100, 500),
                ]);
            }

            // Registros de leche para hembras lecheras
            if (($animal->purpose === 'dairy' || $animal->purpose === 'dual_purpose') && $animal->sex === 'F') {
                $lactationStartDate = now()->subDays(rand(90, 300));
                for ($n = 0; $n < rand(5, 10); $n++) {
                    MilkRecord::create([
                        'animal_id' => $animal->id,
                        'record_date' => $lactationStartDate->copy()->addDays($n),
                        'quantity_liters' => (float) number_format(rand(8, 25), 1),
                        'protein_percentage' => (float) number_format(rand(30, 38) / 100, 2),
                        'fat_percentage' => (float) number_format(rand(35, 42) / 100, 2),
                        'lactose_percentage' => (float) number_format(rand(45, 50) / 100, 2),
                        'lactation_day' => $n + 1,
                        'lactation_cycle' => 1,
                        'quality_score' => rand(75, 95),
                        'notes' => 'Registro de ordeño',
                    ]);
                }
            }

            // Registros reproductivos para hembras
            if ($animal->sex === 'F' && rand(0, 1) === 1) {
                ReproductiveRecord::create([
                    'animal_id' => $animal->id,
                    'mating_date' => $animal->mating_date,
                    'insemination_date' => $animal->insemination_date,
                    'calving_date' => $animal->calving_date,
                    'number_of_offspring' => rand(1, 2),
                    'offspring_sex_distribution' => rand(0, 1) === 0 ? 'Mixed' : ($animal->sex === 'M' ? 'Male' : 'Female'),
                    'gestation_days' => 283,
                    'days_between_calvings' => rand(365, 450),
                    'breed_outcome' => $animal->status === 'active' ? 'Successful' : 'Sold',
                    'notes' => 'Registro reproductivo',
                ]);
            }
        }

        $this->command->info('Fase 1: 10 animales y registros creados exitosamente.');
    }
}
