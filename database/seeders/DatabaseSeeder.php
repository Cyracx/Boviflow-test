<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{


    public function run(): void
    {

        $this->command->info('===== FASE 1: Creando usuarios =====');
        $this->call(UserSeeder::class);


        $this->command->info('===== FASE 1C: Creando usuario demo =====');
        $this->call(DemoSeeder::class);


        $this->command->info('===== FASE 1D: Llenando módulos de la granja demo =====');
        $this->call(DemoFarmDataSeeder::class);


        $this->command->info('===== FASE 1B: Creando especies =====');
        $this->call(SpeciesSeeder::class);


        $this->command->info('===== FASE 2: Creando corrales =====');
        $this->call(CorralSeeder::class);


        $this->command->info('===== FASE 3: Creando animales (lote 1 de 3) =====');
        $this->call(AnimalsPhase1Seeder::class);


        $this->command->info('===== FASE 4: Creando animales (lote 2 de 3) =====');
        $this->call(AnimalsPhase2Seeder::class);


        $this->command->info('===== FASE 5: Creando animales (lote 3 de 3) =====');
        $this->call(AnimalsPhase3Seeder::class);


        $this->command->info('===== FASE 6: Creando inventarios =====');
        $this->call(InventorySeeder::class);





        $this->command->info('✓ ¡Todos los seeders completados exitosamente!');
    }
}
