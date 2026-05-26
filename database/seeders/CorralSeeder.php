<?php

namespace Database\Seeders;

use App\Models\Corral;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CorralSeeder extends Seeder
{


    public function run(): void
    {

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

            Corral::firstOrCreate(
                ['name' => $corral['name']],
                $corral
            );
        }





    }
}
