<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\Corral;
use App\Models\Farm;
use App\Models\FoodInventory;
use App\Models\MedicineInventory;
use App\Models\Species;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoFarmDataSeeder extends Seeder
{
    /**
     * Llena todos los módulos de la granja demo con datos realistas.
     * Usa DB::table() para inserciones masivas (evita hooks de caché por animal).
     */
    public function run(): void
    {
        $now = now();

        // ── 1. Usuario + Granja demo ─────────────────────────────────────────
        $demoUser = User::updateOrCreate(
            ['email' => 'demo@boviflow.test'],
            [
                'name'              => 'Usuario Demo',
                'password'          => Hash::make('Demo1234'),
                'email_verified_at' => $now,
                'can_access'        => true,
                'is_super_admin'    => false,
            ]
        );

        $farm = Farm::updateOrCreate(
            ['name' => 'Rancho Demo Boviflow'],
            [
                'description'       => 'Granja de demostración con datos de ejemplo',
                'owner_id'          => $demoUser->id,
                'created_by'        => $demoUser->id,
                'status'            => 'active',
                'subscription_plan' => 'premium',
                'phone'             => '+52 55 1234 5678',
                'location'          => 'Jalisco, México',
                'email'             => 'rancho@demo.boviflow.test',
            ]
        );

        $farm->users()->syncWithoutDetaching([
            $demoUser->id => ['role' => 'owner', 'invited_at' => $now, 'accepted_at' => $now],
        ]);

        $bovino = Species::firstOrCreate(
            ['name' => 'bovino'],
            ['name' => 'bovino', 'display_name' => 'Bovino']
        );

        // ── 2. Corrales ──────────────────────────────────────────────────────
        $corralesData = [
            ['name' => 'Pastoreo Principal', 'type' => 'grazing',   'capacity' => 80, 'location' => 'Potrero Norte',  'description' => 'Corral de pastoreo principal'],
            ['name' => 'Reproducción',        'type' => 'breeding',  'capacity' => 30, 'location' => 'Galpón A',       'description' => 'Vacas en período reproductivo'],
            ['name' => 'Engorde',             'type' => 'fattening', 'capacity' => 60, 'location' => 'Campo Sur',      'description' => 'Engorde intensivo para toretes'],
            ['name' => 'Cuarentena',          'type' => 'quarantine', 'capacity' => 15, 'location' => 'Galpón B',       'description' => 'Animales nuevos o enfermos'],
            ['name' => 'Destete',             'type' => 'weaning',   'capacity' => 40, 'location' => 'Galpón C',       'description' => 'Terneros en etapa de destete'],
            ['name' => 'Hospital',            'type' => 'hospital',  'capacity' => 10, 'location' => 'Clínica',        'description' => 'Animales en tratamiento clínico'],
        ];

        $corrales = [];
        foreach ($corralesData as $data) {
            $corrales[$data['name']] = Corral::updateOrCreate(
                ['name' => $data['name'], 'farm_id' => $farm->id],
                array_merge($data, ['farm_id' => $farm->id, 'is_active' => true])
            );
        }

        // ── 3. Animales ──────────────────────────────────────────────────────
        $animalesData = [
            ['ear' => 'DEMO-001', 'sex' => 'F', 'breed' => 'Holstein',        'purpose' => 'dairy',        'status' => 'active',   'birth' => '-3 years',   'bw' => 38, 'ww' => 165, 'yw' => 320, 'cw' => 560, 'corral' => 'Reproducción',      'father' => null,       'mother' => null],
            ['ear' => 'DEMO-002', 'sex' => 'F', 'breed' => 'Holstein',        'purpose' => 'dairy',        'status' => 'active',   'birth' => '-4 years',   'bw' => 40, 'ww' => 170, 'yw' => 330, 'cw' => 590, 'corral' => 'Reproducción',      'father' => null,       'mother' => null],
            ['ear' => 'DEMO-003', 'sex' => 'F', 'breed' => 'Jersey',          'purpose' => 'dairy',        'status' => 'active',   'birth' => '-2 years',   'bw' => 32, 'ww' => 140, 'yw' => 280, 'cw' => 420, 'corral' => 'Pastoreo Principal', 'father' => null,       'mother' => null],
            ['ear' => 'DEMO-004', 'sex' => 'F', 'breed' => 'Guernsey',        'purpose' => 'dairy',        'status' => 'active',   'birth' => '-5 years',   'bw' => 36, 'ww' => 155, 'yw' => 305, 'cw' => 510, 'corral' => 'Pastoreo Principal', 'father' => null,       'mother' => null],
            ['ear' => 'DEMO-005', 'sex' => 'M', 'breed' => 'Angus',           'purpose' => 'meat',         'status' => 'active',   'birth' => '-18 months', 'bw' => 42, 'ww' => 185, 'yw' => 370, 'cw' => 480, 'corral' => 'Engorde',           'father' => null,       'mother' => null],
            ['ear' => 'DEMO-006', 'sex' => 'M', 'breed' => 'Brahman',         'purpose' => 'meat',         'status' => 'active',   'birth' => '-20 months', 'bw' => 44, 'ww' => 190, 'yw' => 385, 'cw' => 510, 'corral' => 'Engorde',           'father' => null,       'mother' => null],
            ['ear' => 'DEMO-007', 'sex' => 'M', 'breed' => 'Hereford',        'purpose' => 'meat',         'status' => 'active',   'birth' => '-14 months', 'bw' => 39, 'ww' => 175, 'yw' => 350, 'cw' => 395, 'corral' => 'Engorde',           'father' => null,       'mother' => null],
            ['ear' => 'DEMO-008', 'sex' => 'F', 'breed' => 'Simmental',       'purpose' => 'dual_purpose', 'status' => 'active',   'birth' => '-3 years',   'bw' => 41, 'ww' => 180, 'yw' => 360, 'cw' => 530, 'corral' => 'Pastoreo Principal', 'father' => null,       'mother' => null],
            ['ear' => 'DEMO-009', 'sex' => 'F', 'breed' => 'Charolais',       'purpose' => 'dual_purpose', 'status' => 'active',   'birth' => '-2 years',   'bw' => 43, 'ww' => 182, 'yw' => 365, 'cw' => 490, 'corral' => 'Pastoreo Principal', 'father' => null,       'mother' => null],
            ['ear' => 'DEMO-010', 'sex' => 'M', 'breed' => 'Angus',           'purpose' => 'meat',         'status' => 'active',   'birth' => '-4 months',  'bw' => 35, 'ww' => null, 'yw' => null, 'cw' => 120, 'corral' => 'Destete',          'father' => 'DEMO-006', 'mother' => 'DEMO-001'],
            ['ear' => 'DEMO-011', 'sex' => 'F', 'breed' => 'Holstein',        'purpose' => 'dairy',        'status' => 'active',   'birth' => '-5 months',  'bw' => 33, 'ww' => null, 'yw' => null, 'cw' => 130, 'corral' => 'Destete',          'father' => null,       'mother' => 'DEMO-002'],
            ['ear' => 'DEMO-012', 'sex' => 'M', 'breed' => 'Brahman',         'purpose' => 'meat',         'status' => 'active',   'birth' => '-3 months',  'bw' => 37, 'ww' => null, 'yw' => null, 'cw' => 95,  'corral' => 'Destete',          'father' => 'DEMO-006', 'mother' => 'DEMO-008'],
            ['ear' => 'DEMO-013', 'sex' => 'M', 'breed' => 'Hereford',        'purpose' => 'meat',         'status' => 'sold',     'birth' => '-30 months', 'bw' => 40, 'ww' => 178,  'yw' => 355, 'cw' => 550, 'corral' => null,               'father' => null,       'mother' => null],
            ['ear' => 'DEMO-014', 'sex' => 'F', 'breed' => 'Jersey',          'purpose' => 'dairy',        'status' => 'deceased', 'birth' => '-6 years',   'bw' => 31, 'ww' => 138,  'yw' => 272, 'cw' => 410, 'corral' => null,               'father' => null,       'mother' => null],
            ['ear' => 'DEMO-015', 'sex' => 'F', 'breed' => 'Brahman x Angus', 'purpose' => 'dual_purpose', 'status' => 'active',  'birth' => '-1 year',    'bw' => 38, 'ww' => 162,  'yw' => null, 'cw' => 280, 'corral' => 'Cuarentena',        'father' => null,       'mother' => null],
            ['ear' => 'DEMO-016', 'sex' => 'F', 'breed' => 'Angus',           'purpose' => 'meat',         'status' => 'active',   'birth' => '-2 years',   'bw' => 39, 'ww' => 172,  'yw' => 345, 'cw' => 465, 'corral' => 'Pastoreo Principal', 'father' => null,       'mother' => null],
            ['ear' => 'DEMO-017', 'sex' => 'M', 'breed' => 'Simmental',       'purpose' => 'dual_purpose', 'status' => 'active',   'birth' => '-28 months', 'bw' => 43, 'ww' => 188,  'yw' => 378, 'cw' => 540, 'corral' => 'Engorde',           'father' => null,       'mother' => null],
            ['ear' => 'DEMO-018', 'sex' => 'F', 'breed' => 'Hereford',        'purpose' => 'meat',         'status' => 'active',   'birth' => '-3 years',   'bw' => 38, 'ww' => 168,  'yw' => 338, 'cw' => 498, 'corral' => 'Reproducción',      'father' => null,       'mother' => null],
            ['ear' => 'DEMO-019', 'sex' => 'F', 'breed' => 'Brahman',         'purpose' => 'dual_purpose', 'status' => 'active',   'birth' => '-4 years',   'bw' => 42, 'ww' => 183,  'yw' => 368, 'cw' => 540, 'corral' => 'Reproducción',      'father' => null,       'mother' => null],
            ['ear' => 'DEMO-020', 'sex' => 'M', 'breed' => 'Charolais',       'purpose' => 'meat',         'status' => 'active',   'birth' => '-22 months', 'bw' => 45, 'ww' => 192,  'yw' => 390, 'cw' => 525, 'corral' => 'Engorde',           'father' => null,       'mother' => null],
        ];

        // Primera pasada: crear sin relaciones padre/madre
        $animalesCreados = [];
        foreach ($animalesData as $data) {
            $corralModel = ($data['corral'] && isset($corrales[$data['corral']])) ? $corrales[$data['corral']] : null;

            $animal = Animal::updateOrCreate(
                ['ear_number' => $data['ear'], 'farm_id' => $farm->id],
                [
                    'uuid'                => Str::uuid()->toString(),
                    'farm_id'             => $farm->id,
                    'species_id'          => $bovino->id,
                    'ear_number'          => $data['ear'],
                    'sex'                 => $data['sex'],
                    'breed'               => $data['breed'],
                    'purpose'             => $data['purpose'],
                    'status'              => $data['status'],
                    'birth_date'          => Carbon::parse($data['birth']),
                    'entry_date'          => Carbon::parse($data['birth'])->addWeeks(2),
                    'birth_weight'        => $data['bw'],
                    'weaning_weight'      => $data['ww'],
                    'weaning_age_days'    => $data['ww'] ? rand(150, 210) : null,
                    'one_year_weight'     => $data['yw'],
                    'current_weight'      => $data['cw'],
                    'current_weight_date' => $now->copy()->subDays(rand(1, 14)),
                    'current_corral_id'   => $corralModel?->id,
                    'cached_health_score' => rand(65, 98),
                ]
            );
            $animalesCreados[$data['ear']] = $animal;
        }

        // Segunda pasada: padre / madre
        foreach ($animalesData as $data) {
            $updates = [];
            if ($data['father'] && isset($animalesCreados[$data['father']])) {
                $updates['father_id'] = $animalesCreados[$data['father']]->id;
            }
            if ($data['mother'] && isset($animalesCreados[$data['mother']])) {
                $updates['mother_id'] = $animalesCreados[$data['mother']]->id;
            }
            if (!empty($updates)) {
                $animalesCreados[$data['ear']]->update($updates);
            }
        }

        $animalIds = collect($animalesCreados)->pluck('id', 'ear_number');

        // ── 4. Registros de Salud (bulk via DB::table) ───────────────────────
        // Omitir si ya existen registros para estos animales
        $yaHaySalud = DB::table('health_records')
            ->whereIn('animal_id', $animalIds->values())
            ->exists();

        if (!$yaHaySalud) {
            $healthTypes = [
                ['type' => 'vaccine',   'med' => 'Vacuna Fiebre Aftosa',    'cost' => 85],
                ['type' => 'vaccine',   'med' => 'Vacuna Brucelosis',        'cost' => 120],
                ['type' => 'vaccine',   'med' => 'Vacuna Rabia Bovina',      'cost' => 95],
                ['type' => 'dewormer',  'med' => 'Albendazol 10%',           'cost' => 45],
                ['type' => 'dewormer',  'med' => 'Ivermectina 1%',           'cost' => 60],
                ['type' => 'vitamin',   'med' => 'Complejo B + Fe + Se',     'cost' => 75],
                ['type' => 'vitamin',   'med' => 'Vitaminas A, D, E',        'cost' => 65],
                ['type' => 'treatment', 'med' => 'Oxitetraciclina 200mg',    'cost' => 180],
                ['type' => 'treatment', 'med' => 'Penicilina G Procaína',    'cost' => 150],
                ['type' => 'treatment', 'med' => 'Flunixin Meglumine',       'cost' => 220],
            ];

            $healthRows = [];
            foreach ($animalesCreados as $animal) {
                $numRecords = rand(4, 8);
                for ($i = 0; $i < $numRecords; $i++) {
                    $h = $healthTypes[array_rand($healthTypes)];
                    $daysAgo = rand(1, 540);
                    $nextDose = in_array($h['type'], ['vaccine', 'dewormer'])
                        ? Carbon::now()->subDays($daysAgo)->addDays(rand(90, 180))->toDateString()
                        : null;

                    $healthRows[] = [
                        'animal_id'           => $animal->id,
                        'farm_id'             => $farm->id,
                        'record_date'         => Carbon::now()->subDays($daysAgo)->toDateString(),
                        'type'                => $h['type'],
                        'medication_name'     => $h['med'],
                        'cost'                => $h['cost'] + rand(-10, 30),
                        'next_dose_date'      => $nextDose,
                        'notes'               => 'Aplicado sin complicaciones. Animal en buen estado.',
                        'attended_by_user_id' => $demoUser->id,
                        'created_at'          => $now,
                        'updated_at'          => $now,
                    ];
                }
            }
            foreach (array_chunk($healthRows, 200) as $chunk) {
                DB::table('health_records')->insert($chunk);
            }
            $this->command->info('  → ' . count($healthRows) . ' registros de salud creados.');
        } else {
            $this->command->line('  → Registros de salud ya existían, omitidos.');
        }

        // ── 5. Registros de Alimentación (bulk) ─────────────────────────────
        $yaHayAlimentacion = DB::table('feed_records')
            ->whereIn('animal_id', $animalIds->values())
            ->exists();

        if (!$yaHayAlimentacion) {
            $feedTypes = [
                ['type' => 'Alfalfa Premium',        'kg_min' => 8,  'kg_max' => 15, 'ckg' => 3.5],
                ['type' => 'Heno de Pasto Mixto',    'kg_min' => 10, 'kg_max' => 20, 'ckg' => 2.8],
                ['type' => 'Concentrado Balanceado', 'kg_min' => 5,  'kg_max' => 10, 'ckg' => 6.2],
                ['type' => 'Ensilaje de Maíz',       'kg_min' => 15, 'kg_max' => 25, 'ckg' => 1.9],
                ['type' => 'Grano de Sorgo',         'kg_min' => 4,  'kg_max' => 8,  'ckg' => 4.1],
                ['type' => 'Paja de Avena',          'kg_min' => 6,  'kg_max' => 12, 'ckg' => 1.5],
            ];

            $feedRows = [];
            foreach ($animalesCreados as $animal) {
                // Un registro mensual × 12 meses → 240 filas total
                for ($month = 0; $month < 12; $month++) {
                    $ft = $feedTypes[array_rand($feedTypes)];
                    $qty = rand($ft['kg_min'], $ft['kg_max']);
                    $feedRows[] = [
                        'animal_id'   => $animal->id,
                        'farm_id'     => $farm->id,
                        'record_date' => Carbon::now()->subMonths($month)->startOfMonth()->toDateString(),
                        'feed_type'   => $ft['type'],
                        'quantity_kg' => $qty,
                        'cost'        => round($qty * $ft['ckg'], 2),
                        'created_by'  => $demoUser->id,
                        'updated_by'  => $demoUser->id,
                        'created_at'  => $now,
                        'updated_at'  => $now,
                    ];
                }
            }
            foreach (array_chunk($feedRows, 200) as $chunk) {
                DB::table('feed_records')->insert($chunk);
            }
            $this->command->info('  → ' . count($feedRows) . ' registros de alimentación creados.');
        } else {
            $this->command->line('  → Registros de alimentación ya existían, omitidos.');
        }

        // ── 6. Registros Reproductivos (bulk) ────────────────────────────────
        $yaHayRepro = DB::table('reproductive_records')
            ->whereIn('animal_id', $animalIds->values())
            ->exists();

        if (!$yaHayRepro) {
            $reproRows = [];
            foreach ($animalesCreados as $animal) {
                if ($animal->sex !== 'F' || $animal->status !== 'active') continue;

                // 1-2 ciclos pasados (partos ya ocurridos)
                $cycles = rand(1, 2);
                for ($c = 0; $c < $cycles; $c++) {
                    $matingDate = Carbon::now()->subMonths(rand(14, 36))->subDays(rand(0, 30));
                    $reproRows[] = [
                        'animal_id'         => $animal->id,
                        'farm_id'           => $farm->id,
                        'mating_date'       => $matingDate->toDateString(),
                        'insemination_date' => $matingDate->copy()->addDays(rand(0, 5))->toDateString(),
                        'calving_date'      => $matingDate->copy()->addDays(rand(270, 285))->toDateString(),
                        'status'            => 'calved',
                        'notes'             => 'Parto normal, sin complicaciones.',
                        'created_at'        => $now,
                        'updated_at'        => $now,
                    ];
                }

                // Ciclo en progreso para algunas vacas
                if (rand(0, 1)) {
                    $latestMating = Carbon::now()->subDays(rand(20, 200));
                    $gestDays = $latestMating->diffInDays(now());
                    $status = $gestDays > 285 ? 'calved' : ($gestDays > 200 ? 'expected_calving' : 'inseminated');
                    $reproRows[] = [
                        'animal_id'         => $animal->id,
                        'mating_date'       => $latestMating->toDateString(),
                        'insemination_date' => $latestMating->copy()->addDays(rand(0, 3))->toDateString(),
                        'calving_date'      => $gestDays > 285
                            ? $latestMating->copy()->addDays(rand(278, 285))->toDateString()
                            : null,
                        'farm_id'           => $farm->id,
                        'status'            => $status,
                        'notes'             => 'Inseminación artificial. Confirmar preñez con ecografía.',
                        'created_at'        => $now,
                        'updated_at'        => $now,
                    ];
                }
            }
            foreach (array_chunk($reproRows, 100) as $chunk) {
                DB::table('reproductive_records')->insert($chunk);
            }
            $this->command->info('  → ' . count($reproRows) . ' registros reproductivos creados.');
        } else {
            $this->command->line('  → Registros reproductivos ya existían, omitidos.');
        }

        // ── 7. Inventario de Alimentos ───────────────────────────────────────
        $alimentos = [
            ['name' => 'Alfalfa Premium Seca',     'type' => 'hay',        'qty' => 2500, 'price' => 3.50, 'supplier' => 'Agrocomercial del Norte'],
            ['name' => 'Heno de Pasto Mixto',       'type' => 'hay',        'qty' => 1800, 'price' => 2.80, 'supplier' => 'Rancho El Nogal'],
            ['name' => 'Grano de Maíz Triturado',   'type' => 'grain',      'qty' => 3200, 'price' => 4.10, 'supplier' => 'Proveedora del Campo S.A.'],
            ['name' => 'Sorgo Forrajero',            'type' => 'grain',      'qty' => 1500, 'price' => 3.20, 'supplier' => 'Granos del Bajío'],
            ['name' => 'Ensilaje de Maíz',          'type' => 'silage',     'qty' => 5000, 'price' => 1.90, 'supplier' => 'Silos Agropecuarios'],
            ['name' => 'Concentrado Inicial 20%',   'type' => 'supplement', 'qty' => 800,  'price' => 6.20, 'supplier' => 'Nutrición Animal S.A.'],
            ['name' => 'Suplemento Mineral Bovino', 'type' => 'supplement', 'qty' => 400,  'price' => 8.50, 'supplier' => 'Laboratorios Ruminantes'],
            ['name' => 'Paja de Avena',             'type' => 'other',      'qty' => 1200, 'price' => 1.50, 'supplier' => 'Cosechas del Bajío'],
            ['name' => 'Melaza de Caña',            'type' => 'supplement', 'qty' => 600,  'price' => 2.40, 'supplier' => 'Ingenio La Primavera'],
            ['name' => 'Fórmula Lactación Plus',    'type' => 'formula',    'qty' => 500,  'price' => 9.80, 'supplier' => 'Nutrición Animal S.A.'],
        ];

        foreach ($alimentos as $a) {
            FoodInventory::firstOrCreate(
                ['name' => $a['name'], 'user_id' => $demoUser->id],
                [
                    'user_id'         => $demoUser->id,
                    'description'     => 'Alimento para ganado bovino de alta calidad',
                    'type'            => $a['type'],
                    'quantity_kg'     => $a['qty'],
                    'unit_price'      => $a['price'],
                    'total_value'     => $a['qty'] * $a['price'],
                    'supplier'        => $a['supplier'],
                    'purchase_date'   => $now->copy()->subDays(rand(5, 45)),
                    'expiration_date' => $now->copy()->addDays(rand(60, 240)),
                    'status'          => 'available',
                    'notes'           => 'Lote verificado. Almacenar en lugar seco.',
                    'created_by'      => $demoUser->id,
                    'updated_by'      => $demoUser->id,
                ]
            );
        }

        // ── 8. Inventario de Medicamentos ────────────────────────────────────
        $medicamentos = [
            ['name' => 'Vacuna Fiebre Aftosa',         'type' => 'vaccine',    'ing' => 'Virus FMD atenuado',       'qty' => 100, 'unit' => 'dose', 'price' => 85,  'supplier' => 'BioPharma Veterinaria'],
            ['name' => 'Vacuna Brucelosis RB51',        'type' => 'vaccine',    'ing' => 'Brucella abortus RB51',    'qty' => 50,  'unit' => 'dose', 'price' => 120, 'supplier' => 'Laboratorio de Salud Animal'],
            ['name' => 'Vacuna Rabia Bovina',           'type' => 'vaccine',    'ing' => 'Virus rábico inactivado',  'qty' => 80,  'unit' => 'dose', 'price' => 95,  'supplier' => 'BioPharma Veterinaria'],
            ['name' => 'Albendazol 10% Oral',           'type' => 'dewormer',   'ing' => 'Albendazol',               'qty' => 200, 'unit' => 'ml',   'price' => 45,  'supplier' => 'Distribuidora Agroveterinaria'],
            ['name' => 'Ivermectina 1% Injectable',     'type' => 'dewormer',   'ing' => 'Ivermectina',              'qty' => 150, 'unit' => 'ml',   'price' => 60,  'supplier' => 'Farmacéutica del Campo'],
            ['name' => 'Oxitetraciclina LA 200mg',      'type' => 'antibiotic', 'ing' => 'Oxitetraciclina',          'qty' => 300, 'unit' => 'ml',   'price' => 180, 'supplier' => 'Laboratorios Pfizer Vet'],
            ['name' => 'Penicilina G Procaína',         'type' => 'antibiotic', 'ing' => 'Penicilina G',             'qty' => 240, 'unit' => 'ml',   'price' => 150, 'supplier' => 'Laboratorios Zoetis'],
            ['name' => 'Flunixin Meglumine 5%',         'type' => 'treatment',  'ing' => 'Flunixin meglumine',       'qty' => 100, 'unit' => 'ml',   'price' => 220, 'supplier' => 'Merck Animal Health'],
            ['name' => 'Vitaminas A, D, E Injectable',  'type' => 'vitamin',    'ing' => 'Retinol + Colecalciferol', 'qty' => 180, 'unit' => 'ml',   'price' => 65,  'supplier' => 'Laboratorio de Salud Animal'],
            ['name' => 'Complejo B + Hierro + Selenio', 'type' => 'vitamin',    'ing' => 'Cianocobalamina + Fe',     'qty' => 160, 'unit' => 'ml',   'price' => 75,  'supplier' => 'Nutrición Animal S.A.'],
            ['name' => 'Yodo 10% Solución',             'type' => 'treatment',  'ing' => 'Yodo povidona',            'qty' => 500, 'unit' => 'ml',   'price' => 35,  'supplier' => 'Distribuidora Agroveterinaria'],
            ['name' => 'Oxitocina 10 UI/ml',            'type' => 'treatment',  'ing' => 'Oxitocina sintética',      'qty' => 50,  'unit' => 'dose', 'price' => 140, 'supplier' => 'BioPharma Veterinaria'],
        ];

        foreach ($medicamentos as $m) {
            MedicineInventory::firstOrCreate(
                ['name' => $m['name'], 'user_id' => $demoUser->id],
                [
                    'user_id'           => $demoUser->id,
                    'description'       => 'Medicamento veterinario certificado',
                    'type'              => $m['type'],
                    'active_ingredient' => $m['ing'],
                    'quantity'          => $m['qty'],
                    'unit'              => $m['unit'],
                    'unit_price'        => $m['price'],
                    'total_value'       => $m['qty'] * $m['price'],
                    'supplier'          => $m['supplier'],
                    'batch_number'      => 'LT-' . strtoupper(Str::random(6)),
                    'purchase_date'     => $now->copy()->subDays(rand(5, 60)),
                    'expiration_date'   => $now->copy()->addDays(rand(180, 720)),
                    'status'            => 'available',
                    'side_effects'      => 'Puede causar reacción local en el sitio de aplicación.',
                    'notes'             => 'Conservar entre 2°C y 8°C. No exponer a la luz solar.',
                    'created_by'        => $demoUser->id,
                    'updated_by'        => $demoUser->id,
                ]
            );
        }

        // ── 9. Movimientos de Corrales (bulk) ────────────────────────────────
        $yaHayMovimientos = DB::table('animal_pen_movements')
            ->whereIn('animal_id', $animalIds->values())
            ->exists();

        if (!$yaHayMovimientos) {
            $movRows = [];
            foreach ($animalesCreados as $animal) {
                if (!$animal->current_corral_id) continue;

                // Movimiento actual (entrada al corral vigente, sin exit_date)
                $movRows[] = [
                    'animal_id'  => $animal->id,
                    'farm_id'    => $farm->id,
                    'corral_id'  => $animal->current_corral_id,
                    'entry_date' => $now->copy()->subDays(rand(10, 90)),
                    'exit_date'  => null,
                    'reason'     => 'Ingreso inicial',
                    'status'     => 'active',
                    'notes'      => 'Movimiento registrado al momento del alta del animal.',
                    'created_by' => $demoUser->id,
                    'updated_by' => $demoUser->id,
                    'created_at' => $now,
                    'updated_at' => $now,
                ];

                // 1 movimiento histórico previo
                $otrosCorrales = array_values(
                    array_filter($corrales, fn($c) => $c->id !== $animal->current_corral_id)
                );
                if (!empty($otrosCorrales) && rand(0, 1)) {
                    $prevCorral = $otrosCorrales[array_rand($otrosCorrales)];
                    $entryDate = $now->copy()->subDays(rand(120, 365));
                    $movRows[] = [
                        'animal_id'  => $animal->id,
                        'farm_id'    => $farm->id,
                        'corral_id'  => $prevCorral->id,
                        'entry_date' => $entryDate,
                        'exit_date'  => $entryDate->copy()->addDays(rand(30, 90)),
                        'reason'     => 'Rotación de pastoreo',
                        'status'     => 'active',
                        'notes'      => 'Movimiento por rotación de manejo.',
                        'created_by' => $demoUser->id,
                        'updated_by' => $demoUser->id,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];
                }
            }
            foreach (array_chunk($movRows, 100) as $chunk) {
                DB::table('animal_pen_movements')->insert($chunk);
            }
            $this->command->info('  → ' . count($movRows) . ' movimientos de corrales creados.');
        } else {
            $this->command->line('  → Movimientos de corrales ya existían, omitidos.');
        }

        $total = count($animalesCreados);
        $this->command->info("✓ DemoFarmDataSeeder completado: {$total} animales + salud + alimentación + reproductivo + inventarios + movimientos.");
        $this->command->info('  Email: demo@boviflow.test  |  Password: Demo1234');
    }
}
