<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Ejecuta los seeders en fases para mejor performance
     * 
     * Fase 1: Usuarios
     * Fase 2: Corrales
     * Fase 3: Animales (primera parte - 10)
     * Fase 4: Animales (segunda parte - 10)
     * Fase 5: Animales (tercera parte - 10)
     * Fase 6: Inventarios
     */
    public function run(): void
    {
        // FASE 1: Usuarios
        $this->command->info('===== FASE 1: Creando usuarios =====');
        $this->call(UserSeeder::class);

        // FASE 1C: Usuario Demo con granja y datos de ejemplo
        $this->command->info('===== FASE 1C: Creando usuario demo =====');
        $this->call(DemoSeeder::class);

        // FASE 1D: Datos completos de la granja demo (salud, alimentación, reproductivo, inventarios)
        $this->command->info('===== FASE 1D: Llenando módulos de la granja demo =====');
        $this->call(DemoFarmDataSeeder::class);

        // FASE 1B: Especies (debe ser antes de animales)
        $this->command->info('===== FASE 1B: Creando especies =====');
        $this->call(SpeciesSeeder::class);

        // FASE 2: Corrales
        $this->command->info('===== FASE 2: Creando corrales =====');
        $this->call(CorralSeeder::class);

        // FASE 3: Animales (primeros 10)
        $this->command->info('===== FASE 3: Creando animales (lote 1 de 3) =====');
        $this->call(AnimalsPhase1Seeder::class);

        // FASE 4: Animales (siguientes 10)
        $this->command->info('===== FASE 4: Creando animales (lote 2 de 3) =====');
        $this->call(AnimalsPhase2Seeder::class);

        // FASE 5: Animales (últimos 10)
        $this->command->info('===== FASE 5: Creando animales (lote 3 de 3) =====');
        $this->call(AnimalsPhase3Seeder::class);

        // FASE 6: Inventarios
        $this->command->info('===== FASE 6: Creando inventarios =====');
        $this->call(InventorySeeder::class);

        // Opcional: AnimalPenMovementSeeder comentado por ser muy lento
        // $this->command->info('===== FASE 7: Creando movimientos de corrales =====');
        // $this->call(AnimalPenMovementSeeder::class);

        $this->command->info('✓ ¡Todos los seeders completados exitosamente!');
    }
}
