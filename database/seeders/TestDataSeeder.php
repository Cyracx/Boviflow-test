<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\User;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use App\Models\MilkRecord;
use App\Models\ReproductiveRecord;
use App\Models\MedicineInventory;
use App\Models\FoodInventory;
use App\Models\InventoryMovement;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class TestDataSeeder extends Seeder
{
    public function run(): void
    {
        // ADAPTACIÓN PARA SUPABASE (POSTGRESQL)
        // Desactivamos restricciones genéricamente usando Laravel
        Schema::disableForeignKeyConstraints();
        
        // En PostgreSQL, el Truncate requiere CASCADE si hay llaves foráneas.
        // También reiniciamos los IDs porque el for loop de abajo asume que los IDs empiezan en 1.
        DB::statement('TRUNCATE TABLE health_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE feed_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE milk_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE reproductive_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE animals RESTART IDENTITY CASCADE;');
        
        // Reactivamos restricciones
        Schema::enableForeignKeyConstraints();

        // Crear 120 animales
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

        // Razas disponibles
        $breeds = ['Angus', 'Brahman', 'Brahman x Angus', 'Hereford', 'Charolais', 'Simmental', 'Guernsey', 'Jersey', 'Holstein'];
        $purposes = ['meat', 'dairy', 'dual_purpose'];

        for ($i = 1; $i <= 120; $i++) {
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
                'status' => $status,
                'reason_for_removal' => $status !== 'active' ? 'Venta para abasto' : null,
                'father_id' => $i > 1 ? rand(1, $i - 1) : null,
                'mother_id' => $i > 2 ? rand(1, $i - 2) : null,
            ]);

            // Agregar datos reproductivos para hembras (50% probabilidad)
            if ($sex === 'F') {
                if (rand(0, 1) === 1) {
                    $animal->update(['mating_date' => Carbon::now()->subMonths(rand(1, 6))]);
                }
                if (rand(0, 1) === 1) {
                    $animal->update(['insemination_date' => Carbon::now()->subMonths(rand(2, 8))]);
                }
                if (rand(0, 1) === 1) {
                    $animal->update(['calving_date' => Carbon::now()->addMonths(rand(1, 3))]);
                }
            }

            // Crear 3-8 registros de salud por animal
            for ($j = 0; $j < rand(3, 8); $j++) {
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

            // Crear 4-10 registros de alimentación por animal
            for ($k = 0; $k < rand(4, 10); $k++) {
                FeedRecord::create([
                    'animal_id' => $animal->id,
                    'record_date' => now()->subDays(rand(1, 180)),
                    'feed_type' => $feedTypes[array_rand($feedTypes)],
                    'quantity_kg' => number_format(rand(5, 25), 2),
                    'cost' => rand(100, 500),
                ]);
            }

            // Crear MilkRecords para animales lecheros (si purpose es dairy o dual_purpose)
            if (($animal->purpose === 'dairy' || $animal->purpose === 'dual_purpose') && $animal->sex === 'F') {
                $lactationCycle = 1;
                for ($m = 0; $m < rand(2, 4); $m++) { // 2-4 ciclos de lactancia
                    $lactationStartDate = now()->subDays(rand(90, 300));
                    for ($n = 0; $n < rand(60, 120); $n++) { // 60-120 días de lactancia
                        MilkRecord::create([
                            'animal_id' => $animal->id,
                            'record_date' => $lactationStartDate->copy()->addDays($n),
                            'quantity_liters' => (float) number_format(rand(8, 25), 1),
                            'protein_percentage' => (float) number_format(rand(30, 38) / 100, 2),
                            'fat_percentage' => (float) number_format(rand(35, 42) / 100, 2),
                            'lactose_percentage' => (float) number_format(rand(45, 50) / 100, 2),
                            'lactation_day' => $n + 1,
                            'lactation_cycle' => $lactationCycle,
                            'quality_score' => rand(75, 95),
                            'notes' => 'Registro de ordeño',
                        ]);
                    }
                    $lactationCycle++;
                }
            }

            // Crear ReproductiveRecords para hembras
            if ($animal->sex === 'F' && rand(0, 1) === 1) {
                ReproductiveRecord::create([
                    'animal_id' => $animal->id,
                    'mating_date' => $animal->mating_date,
                    'insemination_date' => $animal->insemination_date,
                    'calving_date' => $animal->calving_date,
                    'number_of_offspring' => rand(1, 2),
                    'offspring_sex_distribution' => rand(0, 1) === 0 ? 'Mixed' : ($animal->sex === 'M' ? 'Male' : 'Female'),
                    'gestation_days' => 283, // Promedio para bovinos
                    'days_between_calvings' => rand(365, 450),
                    'breed_outcome' => $animal->status === 'active' ? 'Successful' : 'Sold',
                    'notes' => 'Registro reproductivo',
                ]);
            }
        }

        // Crear Food Inventory
        $adminUser = User::where('role', 'admin')->first();
        if(!$adminUser) {
            $this->command->error('No se encontró un usuario admin. Corre el DatabaseSeeder primero.');
            return;
        }

        $foodNames = ['Heno de alfalfa', 'Grano de maíz', 'Ensilaje de maíz', 'Concentrado balanceado', 'Paja', 'Heno de pasto mixto', 'Sorgo forrajero', 'Avena'];
        $foodTypes = ['hay', 'grain', 'silage', 'supplement', 'formula', 'other'];
        $foodSuppliers = ['Granja Del Valle', 'Agrocomercial S.A.', 'Distributora Agrícola', 'Proveedora del Campo', 'La Mejor Cosecha'];

        for ($i = 0; $i < 15; $i++) {
            $quantityKg = rand(100, 1000);
            $unitPrice = rand(5, 50);
            FoodInventory::create([
                'user_id' => $adminUser->id,
                'name' => $foodNames[array_rand($foodNames)],
                'description' => 'Alimento para ganado de calidad',
                'type' => $foodTypes[array_rand($foodTypes)],
                'quantity_kg' => $quantityKg,
                'unit_price' => $unitPrice,
                'total_value' => $quantityKg * $unitPrice,
                'supplier' => $foodSuppliers[array_rand($foodSuppliers)],
                'purchase_date' => now()->subDays(rand(5, 60)),
                'expiration_date' => now()->addDays(rand(30, 180)),
                'status' => 'available',
                'notes' => 'Stock de alimentación',
                'created_by' => $adminUser->id,
                'updated_by' => $adminUser->id,
            ]);
        }

        // Crear Medicine Inventory
        $medicineNames = ['Vacuna contra Fiebre Aftosa', 'Antibiótico (Oxitetraciclina)', 'Desparasitante (Albendazol)', 'Vitaminas A, D, E', 'Inyectable antiinflamatorio', 'Pomada cicatrizante', 'Solución bucal'];
        $medicineTypes = ['vaccine', 'antibiotic', 'dewormer', 'vitamin', 'treatment', 'treatment', 'other'];
        $medicineSuppliers = ['Farmacéutica Veterinaria', 'Laboratorio de Salud Animal', 'Distribuidora de Medicinas', 'Suministros Veterinarios S.A.', 'La Botica del Rancho'];

        for ($i = 0; $i < 20; $i++) {
            $quantity = rand(10, 500);
            $unitPrice = rand(5, 150);
            MedicineInventory::create([
                'user_id' => $adminUser->id,
                'name' => $medicineNames[array_rand($medicineNames)],
                'description' => 'Medicamento veterinario de calidad certificada',
                'type' => $medicineTypes[array_rand($medicineTypes)],
                'active_ingredient' => 'Principio activo relevante',
                'quantity' => $quantity,
                'unit' => ['dose', 'ml', 'bottle', 'vial'][array_rand(['dose', 'ml', 'bottle', 'vial'])],
                'unit_price' => $unitPrice,
                'total_value' => $quantity * $unitPrice,
                'supplier' => $medicineSuppliers[array_rand($medicineSuppliers)],
                'batch_number' => 'LOT' . strtoupper(uniqid()),
                'purchase_date' => now()->subDays(rand(5, 90)),
                'expiration_date' => now()->addDays(rand(60, 365)),
                'status' => 'available',
                'notes' => 'Medicamento en stock',
                'side_effects' => 'Ver prospecto adjunto',
                'created_by' => $adminUser->id,
                'updated_by' => $adminUser->id,
            ]);
        }

        // Crear movimientos de inventario
        $foodItems = FoodInventory::all();
        $medicineItems = MedicineInventory::all();

        foreach ($foodItems as $food) {
            for ($i = 0; $i < rand(1, 3); $i++) {
                $quantityChange = rand(10, 100);
                InventoryMovement::create([
                    'user_id' => $adminUser->id,
                    'inventory_type' => 'food',
                    'inventory_id' => $food->id,
                    'movement_type' => 'out',
                    'quantity_change' => $quantityChange,
                    'quantity_before' => $food->quantity_kg + $quantityChange,
                    'quantity_after' => $food->quantity_kg,
                    'reference' => 'FEED' . rand(1000, 9999),
                    'notes' => 'Alimentación de ganado',
                    'movement_date' => now()->subDays(rand(1, 30)),
                ]);
            }
        }

        foreach ($medicineItems as $medicine) {
            for ($i = 0; $i < rand(1, 2); $i++) {
                $quantityChange = rand(1, 50);
                InventoryMovement::create([
                    'user_id' => $adminUser->id,
                    'inventory_type' => 'medicine',
                    'inventory_id' => $medicine->id,
                    'movement_type' => 'out',
                    'quantity_change' => $quantityChange,
                    'quantity_before' => $medicine->quantity + $quantityChange,
                    'quantity_after' => $medicine->quantity,
                    'reference' => 'MED' . rand(1000, 9999),
                    'notes' => 'Uso en tratamientos',
                    'movement_date' => now()->subDays(rand(1, 30)),
                ]);
            }
        }

        // Asignar animales a corrales
        $this->command->info('Asignando animales a corrales...');
        $corrals = \App\Models\Corral::all();
        $allAnimals = Animal::all();
        $animalIndex = 0;

        foreach ($corrals as $corral) {
            $animalsPerCorral = rand(8, 20);
            for ($i = 0; $i < $animalsPerCorral && $animalIndex < $allAnimals->count(); $i++) {
                $animal = $allAnimals[$animalIndex];
                $animal->update(['current_corral_id' => $corral->id]);

                \App\Models\AnimalPenMovement::create([
                    'animal_id' => $animal->id,
                    'corral_id' => $corral->id,
                    'entry_date' => now()->subDays(rand(5, 90)),
                    'exit_date' => null,
                    'duration_days' => rand(10, 90),
                    'reason' => ['Ingreso inicial', 'Rotación de pastoreo', 'Crianza', 'Recuperación'][array_rand(['Ingreso inicial', 'Rotación de pastoreo', 'Crianza', 'Recuperación'])],
                    'status' => 'active',
                ]);

                $animalIndex++;
            }
        }

        // Calcular y cachear health_score
        $this->command->info('Calculando health scores y costos cacheados...');
        $animals = Animal::all();
        foreach ($animals as $animal) {
            $score = 100;

            $lastHealthCheck = DB::table('health_records')
                ->where('animal_id', $animal->id)
                ->orderBy('record_date', 'desc')
                ->value('record_date');

            if (!$lastHealthCheck || Carbon::parse($lastHealthCheck)->diffInMonths(now()) > 3) {
                $score -= 20;
            }

            $overdueVaccines = DB::table('health_records')
                ->where('animal_id', $animal->id)
                ->where('next_dose_date', '<', now())
                ->count();

            $score -= ($overdueVaccines * 15);

            $healthCost = $animal->healthRecords()->sum('cost') ?? 0;
            $feedCost = $animal->feedRecords()->sum('cost') ?? 0;

            $animal->update([
                'cached_health_score' => max(0, min(100, (int) round($score))),
                'cached_total_cost' => $healthCost + $feedCost,
                'cached_at' => now()
            ]);
        }

        $this->command->info('Base de datos poblada con éxito en PostgreSQL (Supabase).');
    }
}