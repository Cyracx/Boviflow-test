<?php

namespace Database\Seeders;

use App\Models\Corral;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CorralSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create specific corrals for the farm
        $corrals = [
            [
                'name' => 'Reproducción Norte',
                'location' => 'Galpón Norte',
                'description' => 'Corral para animales en reproducción - Sector Norte',
                'capacity' => 30,
                'type' => 'breeding',
                'is_active' => true,
            ],
            [
                'name' => 'Reproducción Sur',
                'location' => 'Galpón Sur',
                'description' => 'Corral para animales en reproducción - Sector Sur',
                'capacity' => 25,
                'type' => 'breeding',
                'is_active' => true,
            ],
            [
                'name' => 'Pastoreo A',
                'location' => 'Potrero Norte',
                'description' => 'Corral de pastoreo principal',
                'capacity' => 80,
                'type' => 'grazing',
                'is_active' => true,
            ],
            [
                'name' => 'Pastoreo B',
                'location' => 'Potrero Sur',
                'description' => 'Corral de pastoreo secundario',
                'capacity' => 60,
                'type' => 'grazing',
                'is_active' => true,
            ],
            [
                'name' => 'Cuarentena',
                'location' => 'Galpón Este',
                'description' => 'Corral de cuarentena para animales nuevos o enfermos',
                'capacity' => 15,
                'type' => 'quarantine',
                'is_active' => true,
            ],
            [
                'name' => 'Hospital Veterinario',
                'location' => 'Clínica',
                'description' => 'Corral para tratamientos y recuperación',
                'capacity' => 10,
                'type' => 'hospital',
                'is_active' => true,
            ],
            [
                'name' => 'Destete Jóvenes',
                'location' => 'Galpón Oeste',
                'description' => 'Corral para terneros recientemente destetados',
                'capacity' => 50,
                'type' => 'weaning',
                'is_active' => true,
            ],
            [
                'name' => 'Engorde',
                'location' => 'Campo Lejano',
                'description' => 'Corral para engorde de animales listos para venta',
                'capacity' => 100,
                'type' => 'fattening',
                'is_active' => true,
            ],
        ];

        foreach ($corrals as $corral) {
            // Use firstOrCreate to make seeder idempotent
            Corral::firstOrCreate(
                ['name' => $corral['name']],
                $corral
            );
        }

        // Optional: Create additional random corrals (disabled to prevent duplicates)
        // if (Corral::count() < 13) {
        //     Corral::factory()->count(5)->create();
        // }
    }
}
