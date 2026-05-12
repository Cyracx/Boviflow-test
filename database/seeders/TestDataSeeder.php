<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\Farm;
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
        Schema::disableForeignKeyConstraints();

        // En PostgreSQL, el Truncate requiere CASCADE si hay llaves foráneas.
        // También reiniciamos los IDs porque el for loop de abajo asume que los IDs empiezan en 1.
        DB::statement('TRUNCATE TABLE health_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE feed_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE milk_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE reproductive_records RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE animals RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE farm_user RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE farms RESTART IDENTITY CASCADE;');
        DB::statement('TRUNCATE TABLE users RESTART IDENTITY CASCADE;');

        // Reactivamos restricciones
        Schema::enableForeignKeyConstraints();

        // ===== CREAR USUARIOS CON DIFERENTES ROLES =====

        // SUPER ADMINS
        $superAdmin1 = User::factory()->create([
            'name' => 'Super Admin 1',
            'email' => 'superadmin1@test.com',
            'is_super_admin' => true,
            'role' => 'super_admin',
        ]);

        $superAdmin2 = User::factory()->create([
            'name' => 'Super Admin 2',
            'email' => 'superadmin2@test.com',
            'is_super_admin' => true,
            'role' => 'super_admin',
        ]);

        // FARM OWNERS
        $owner1 = User::factory()->create([
            'name' => 'Javier García',
            'email' => 'javier@ganaderia1.com',
            'is_super_admin' => false,
            'role' => 'farm_owner',
        ]);

        $owner2 = User::factory()->create([
            'name' => 'María López',
            'email' => 'maria@ganaderia2.com',
            'is_super_admin' => false,
            'role' => 'farm_owner',
        ]);

        // ===== CREAR GRANJAS =====
        $farm1 = Farm::factory()->create([
            'owner_id' => $owner1->id,
            'name' => 'La Verde',
            'location' => 'Córdoba, Argentina',
            'status' => 'active',
        ]);

        $farm2 = Farm::factory()->create([
            'owner_id' => $owner2->id,
            'name' => 'El Horizonte',
            'location' => 'Buenos Aires, Argentina',
            'status' => 'trial',
        ]);

        // ===== AGREGAR USUARIOS A GRANJAS =====

        // Farm 1: La Verde
        $manager1 = User::factory()->create([
            'name' => 'Juan Pérez',
            'email' => 'juan@laverde.com',
            'role' => 'manager',
        ]);
        $farm1->users()->attach($manager1, ['role' => 'manager']);

        $vet1 = User::factory()->create([
            'name' => 'Dr. Roberto Silva',
            'email' => 'vet@laverde.com',
            'role' => 'veterinarian',
        ]);
        $farm1->users()->attach($vet1, ['role' => 'veterinarian']);

        $worker1 = User::factory()->create([
            'name' => 'Pedro González',
            'email' => 'pedro@laverde.com',
            'role' => 'worker',
        ]);
        $farm1->users()->attach($worker1, ['role' => 'worker']);

        // Farm 2: El Horizonte
        $admin2 = User::factory()->create([
            'name' => 'Ana Martínez',
            'email' => 'ana@horizonte.com',
            'role' => 'admin',
        ]);
        $farm2->users()->attach($admin2, ['role' => 'admin']);

        $vet2 = User::factory()->create([
            'name' => 'Dra. Patricia Gómez',
            'email' => 'pat@horizonte.com',
            'role' => 'veterinarian',
        ]);
        $farm2->users()->attach($vet2, ['role' => 'veterinarian']);

        // Crear 50 animales (reducido de 120 para performance en desarrollo)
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

        // Crear 15 animales para Farm 1
        for ($i = 1; $i <= 15; $i++) {
            $birthDate = Carbon::now()->subMonths(rand(6, 36));
            $sex = $sexes[array_rand($sexes)];
            $status = $statuses[array_rand($statuses)];
            $earNumber = 'F1-' . str_pad($i, 5, '0', STR_PAD_LEFT);
            $breed = $breeds[array_rand($breeds)];
            $purpose = $purposes[array_rand($purposes)];

            $animal = Animal::create([
                'farm_id' => $farm1->id,  // ✅ Asociar a Farm 1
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
            ]);

            // Crear 2-4 registros de salud por animal
            for ($j = 0; $j < rand(2, 4); $j++) {
                $healthType = $healthTypes[array_rand($healthTypes)];
                HealthRecord::create([
                    'animal_id' => $animal->id,
                    'farm_id' => $farm1->id,
                    'record_date' => now()->subDays(rand(1, 180)),
                    'type' => $healthType,
                    'medication_name' => $medicationMap[$healthType],
                    'next_dose_date' => now()->addMonths(rand(1, 6)),
                    'cost' => rand(50, 300),
                    'notes' => 'Registro de rutina',
                ]);
            }

            // Crear 2-5 registros de alimentación por animal
            for ($k = 0; $k < rand(2, 5); $k++) {
                FeedRecord::create([
                    'animal_id' => $animal->id,
                    'farm_id' => $farm1->id,
                    'record_date' => now()->subDays(rand(1, 180)),
                    'feed_type' => $feedTypes[array_rand($feedTypes)],
                    'quantity_kg' => number_format(rand(5, 25), 2),
                    'cost' => rand(100, 500),
                ]);
            }

            // Crear MilkRecords para animales lecheros (si purpose es dairy o dual_purpose)
            // OPTIMIZACIÓN DRÁSTICA: Solo 5-10 registros por ciclo
            if (($animal->purpose === 'dairy' || $animal->purpose === 'dual_purpose') && $animal->sex === 'F') {
                $lactationCycle = 1;
                // Solo 1 ciclo
                $lactationStartDate = now()->subDays(rand(90, 300));
                // Solo 5-10 registros (reducido de 20-40)
                for ($n = 0; $n < rand(5, 10); $n++) {
                    MilkRecord::create([
                        'animal_id' => $animal->id,
                        'farm_id' => $farm1->id,  // ✅ Agregar farm_id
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
            }

            // Crear ReproductiveRecords para hembras
            if ($animal->sex === 'F' && rand(0, 1) === 1) {
                ReproductiveRecord::create([
                    'animal_id' => $animal->id,
                    'farm_id' => $farm1->id,  // ✅ Agregar farm_id
                    'mating_date' => Carbon::now()->subMonths(rand(3, 9)),
                    'insemination_date' => Carbon::now()->subMonths(rand(4, 10)),
                    'calving_date' => Carbon::now()->addMonths(rand(1, 6)),
                    'number_of_offspring' => rand(1, 2),
                    'offspring_sex_distribution' => rand(0, 1) === 0 ? 'Mixed' : 'Female',
                    'gestation_days' => 283,
                    'days_between_calvings' => rand(365, 450),
                    'breed_outcome' => $animal->status === 'active' ? 'Successful' : 'Sold',
                    'notes' => 'Registro reproductivo',
                ]);
            }
        }

        // Crear 15 animales para Farm 2
        for ($i = 1; $i <= 15; $i++) {
            $birthDate = Carbon::now()->subMonths(rand(6, 36));
            $sex = $sexes[array_rand($sexes)];
            $status = $statuses[array_rand($statuses)];
            $earNumber = 'F2-' . str_pad($i, 5, '0', STR_PAD_LEFT);
            $breed = $breeds[array_rand($breeds)];
            $purpose = $purposes[array_rand($purposes)];

            $animal = Animal::create([
                'farm_id' => $farm2->id,  // ✅ Asociar a Farm 2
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
            ]);

            // Crear 2-4 registros de salud por animal
            for ($j = 0; $j < rand(2, 4); $j++) {
                $healthType = $healthTypes[array_rand($healthTypes)];
                HealthRecord::create([
                    'animal_id' => $animal->id,
                    'farm_id' => $farm2->id,
                    'record_date' => now()->subDays(rand(1, 180)),
                    'type' => $healthType,
                    'medication_name' => $medicationMap[$healthType],
                    'next_dose_date' => now()->addMonths(rand(1, 6)),
                    'cost' => rand(50, 300),
                    'notes' => 'Registro de rutina',
                ]);
            }
        }

        // Crear Food Inventory
        $adminUser = User::where('role', 'admin')->first();
        if (!$adminUser) {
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

        // Asignar animales a corrales (comentado para performance en desarrollo)
        // $this->command->info('Asignando animales a corrales...');
        // $corrals = \App\Models\Corral::all();
        // $allAnimals = Animal::all();
        // $animalIndex = 0;
        //
        // foreach ($corrals as $corral) {
        //     $animalsPerCorral = rand(8, 20);
        //     for ($i = 0; $i < $animalsPerCorral && $animalIndex < $allAnimals->count(); $i++) {
        //         $animal = $allAnimals[$animalIndex];
        //         $animal->update(['current_corral_id' => $corral->id]);
        //
        //         \App\Models\AnimalPenMovement::create([
        //             'animal_id' => $animal->id,
        //             'corral_id' => $corral->id,
        //             'entry_date' => now()->subDays(rand(5, 90)),
        //             'exit_date' => null,
        //             'duration_days' => rand(10, 90),
        //             'reason' => ['Ingreso inicial', 'Rotación de pastoreo', 'Crianza', 'Recuperación'][array_rand(['Ingreso inicial', 'Rotación de pastoreo', 'Crianza', 'Recuperación'])],
        //             'status' => 'active',
        //         ]);
        //
        //         $animalIndex++;
        //     }
        // }

        $this->command->info('✅ Base de datos poblada con éxito en PostgreSQL (Supabase).');
        $this->command->newLine();

        $this->command->info('🔐 SUPER ADMINS - Panel de administración (/admin):');
        $this->command->line("  📧 superadmin1@test.com / password");
        $this->command->line("  📧 superadmin2@test.com / password");
        $this->command->newLine();

        $this->command->info('👨‍🌾 FARM OWNERS - Dueños de granjas:');
        $this->command->line("  Javier García (javier@ganaderia1.com)");
        $this->command->line("    → Granja: La Verde (ACTIVE)");
        $this->command->line("    → Usuarios: Manager, Veterinarian, 2 Workers");
        $this->command->newLine();
        $this->command->line("  María López (maria@ganaderia2.com)");
        $this->command->line("    → Granja: El Horizonte (TRIAL)");
        $this->command->line("    → Usuarios: Admin, Veterinarian");
        $this->command->newLine();

        $this->command->info('📊 USUARIOS POR FUNCIÓN:');
        $this->command->line("  Manager: juan@laverde.com");
        $this->command->line("  Admin: ana@horizonte.com");
        $this->command->line("  Veterinarians: vet@laverde.com, pat@horizonte.com");
        $this->command->line("  Workers: pedro@laverde.com, luis@laverde.com");
        $this->command->newLine();

        $this->command->info('🐄 DATOS SIMULADOS:');
        $this->command->line("  30 animales (15 por granja)");
        $this->command->line("  90+ registros de salud");
        $this->command->line("  60+ registros de alimentación");
        $this->command->line("  Algunos registros de leche y reproducción");
        $this->command->newLine();

        $this->command->info('ℹ️  Contraseña por defecto: password');
        $this->command->info('📝 Nota: Los usuarios deben verificar email antes de acceder (code: 123456)');
    }
}
