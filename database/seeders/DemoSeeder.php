<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\Corral;
use App\Models\Farm;
use App\Models\Species;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoSeeder extends Seeder
{
    /**
     * Crea el usuario demo con una granja completa lista para explorar.
     * Credenciales: demo@boviflow.test / Demo1234
     */
    public function run(): void
    {
        // 1. Usuario demo
        $demoUser = User::updateOrCreate(
            ['email' => 'demo@boviflow.test'],
            [
                'name'              => 'Usuario Demo',
                'password'          => Hash::make('Demo1234'),
                'email_verified_at' => now(),
                'can_access'        => true,
                'is_super_admin'    => false,
            ]
        );

        // 2. Granja demo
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

        // Asociar usuario a la granja en la tabla pivot (owner implícito + miembro explícito)
        $farm->users()->syncWithoutDetaching([
            $demoUser->id => ['role' => 'owner', 'invited_at' => now(), 'accepted_at' => now()],
        ]);

        // 3. Especie bovinos (reusa si ya existe)
        $bovino = Species::firstOrCreate(
            ['name' => 'bovino'],
            ['name' => 'bovino', 'display_name' => 'Bovino']
        );

        // 4. Corrales de la granja demo
        $corralesData = [
            ['name' => 'Pastoreo Principal', 'type' => 'grazing',     'capacity' => 80,  'location' => 'Potrero Norte'],
            ['name' => 'Reproducción',        'type' => 'breeding',    'capacity' => 30,  'location' => 'Galpón A'],
            ['name' => 'Engorde',             'type' => 'fattening',   'capacity' => 60,  'location' => 'Campo Sur'],
            ['name' => 'Cuarentena',          'type' => 'quarantine',  'capacity' => 15,  'location' => 'Galpón B'],
            ['name' => 'Destete',             'type' => 'weaning',     'capacity' => 40,  'location' => 'Galpón C'],
        ];

        $corrales = [];
        foreach ($corralesData as $data) {
            $corrales[$data['name']] = Corral::firstOrCreate(
                ['name' => $data['name'], 'farm_id' => $farm->id],
                array_merge($data, ['farm_id' => $farm->id, 'is_active' => true])
            );
        }

        // 5. Animales de la granja demo
        $animalesData = [
            // Vacas lecheras
            ['ear_number' => 'DEMO-001', 'sex' => 'F', 'breed' => 'Holstein',    'purpose' => 'dairy',        'status' => 'active', 'birth_date' => '-3 years', 'current_weight' => 560, 'corral' => 'Reproducción'],
            ['ear_number' => 'DEMO-002', 'sex' => 'F', 'breed' => 'Holstein',    'purpose' => 'dairy',        'status' => 'active', 'birth_date' => '-4 years', 'current_weight' => 590, 'corral' => 'Reproducción'],
            ['ear_number' => 'DEMO-003', 'sex' => 'F', 'breed' => 'Jersey',      'purpose' => 'dairy',        'status' => 'active', 'birth_date' => '-2 years', 'current_weight' => 420, 'corral' => 'Pastoreo Principal'],
            ['ear_number' => 'DEMO-004', 'sex' => 'F', 'breed' => 'Guernsey',    'purpose' => 'dairy',        'status' => 'active', 'birth_date' => '-5 years', 'current_weight' => 510, 'corral' => 'Pastoreo Principal'],
            // Toros/toretes de engorde
            ['ear_number' => 'DEMO-005', 'sex' => 'M', 'breed' => 'Angus',       'purpose' => 'meat',         'status' => 'active', 'birth_date' => '-18 months', 'current_weight' => 480, 'corral' => 'Engorde'],
            ['ear_number' => 'DEMO-006', 'sex' => 'M', 'breed' => 'Brahman',     'purpose' => 'meat',         'status' => 'active', 'birth_date' => '-20 months', 'current_weight' => 510, 'corral' => 'Engorde'],
            ['ear_number' => 'DEMO-007', 'sex' => 'M', 'breed' => 'Hereford',    'purpose' => 'meat',         'status' => 'active', 'birth_date' => '-14 months', 'current_weight' => 395, 'corral' => 'Engorde'],
            // Doble propósito
            ['ear_number' => 'DEMO-008', 'sex' => 'F', 'breed' => 'Simmental',   'purpose' => 'dual_purpose', 'status' => 'active', 'birth_date' => '-3 years', 'current_weight' => 530, 'corral' => 'Pastoreo Principal'],
            ['ear_number' => 'DEMO-009', 'sex' => 'F', 'breed' => 'Charolais',   'purpose' => 'dual_purpose', 'status' => 'active', 'birth_date' => '-2 years', 'current_weight' => 490, 'corral' => 'Pastoreo Principal'],
            // Terneros
            ['ear_number' => 'DEMO-010', 'sex' => 'M', 'breed' => 'Angus',       'purpose' => 'meat',         'status' => 'active', 'birth_date' => '-4 months', 'current_weight' => 120, 'corral' => 'Destete'],
            ['ear_number' => 'DEMO-011', 'sex' => 'F', 'breed' => 'Holstein',    'purpose' => 'dairy',        'status' => 'active', 'birth_date' => '-5 months', 'current_weight' => 130, 'corral' => 'Destete'],
            ['ear_number' => 'DEMO-012', 'sex' => 'M', 'breed' => 'Brahman',     'purpose' => 'meat',         'status' => 'active', 'birth_date' => '-3 months', 'current_weight' => 95,  'corral' => 'Destete'],
            // Vendidos/fallecidos para mostrar historial
            ['ear_number' => 'DEMO-013', 'sex' => 'M', 'breed' => 'Hereford',    'purpose' => 'meat',         'status' => 'sold',   'birth_date' => '-30 months', 'current_weight' => 550, 'corral' => null],
            ['ear_number' => 'DEMO-014', 'sex' => 'F', 'breed' => 'Jersey',      'purpose' => 'dairy',        'status' => 'deceased', 'birth_date' => '-6 years', 'current_weight' => 410, 'corral' => null],
            // En cuarentena
            ['ear_number' => 'DEMO-015', 'sex' => 'F', 'breed' => 'Brahman x Angus', 'purpose' => 'dual_purpose', 'status' => 'active', 'birth_date' => '-1 year', 'current_weight' => 280, 'corral' => 'Cuarentena'],
        ];

        foreach ($animalesData as $data) {
            $corralModel = $data['corral'] ? ($corrales[$data['corral']] ?? null) : null;

            Animal::updateOrCreate(
                ['ear_number' => $data['ear_number'], 'farm_id' => $farm->id],
                [
                    'uuid'               => Str::uuid()->toString(),
                    'farm_id'            => $farm->id,
                    'species_id'         => $bovino->id,
                    'ear_number'         => $data['ear_number'],
                    'sex'                => $data['sex'],
                    'breed'              => $data['breed'],
                    'purpose'            => $data['purpose'],
                    'status'             => $data['status'],
                    'birth_date'         => Carbon::parse($data['birth_date']),
                    'entry_date'         => Carbon::parse($data['birth_date'])->addWeeks(2),
                    'birth_weight'       => rand(28, 45),
                    'current_weight'     => $data['current_weight'],
                    'current_corral_id'  => $corralModel?->id,
                    'cached_health_score' => rand(65, 98),
                ]
            );
        }

        $this->command->info('✓ Demo: usuario, granja "Rancho Demo Boviflow" y 15 animales creados.');
        $this->command->info('  Email: demo@boviflow.test | Password: Demo1234');
    }
}
