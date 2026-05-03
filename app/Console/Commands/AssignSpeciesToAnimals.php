<?php

namespace App\Console\Commands;

use App\Models\Animal;
use App\Models\Species;
use Illuminate\Console\Command;

class AssignSpeciesToAnimals extends Command
{
    protected $signature = 'app:assign-species-to-animals {--species=bovine : Especie a asignar a animales sin especie}';
    protected $description = 'Asigna especies a animales existentes que no tengan species_id';

    public function handle()
    {
        $defaultSpecies = $this->option('species');

        // Validar que la especie existe
        $species = Species::where('name', $defaultSpecies)->first();
        if (!$species) {
            $this->error("Especie '{$defaultSpecies}' no encontrada.");
            return 1;
        }

        // Contar animales sin especie
        $animalsWithoutSpecies = Animal::whereNull('species_id')->count();

        if ($animalsWithoutSpecies === 0) {
            $this->info('✓ Todos los animales ya tienen especies asignadas.');
            return 0;
        }

        // Confirmar acción
        if (!$this->confirm(
            "¿Asignar especie '{$species->display_name}' a {$animalsWithoutSpecies} animales?",
            true
        )) {
            $this->info('Operación cancelada.');
            return 1;
        }

        // Actualizar animales
        $updated = Animal::whereNull('species_id')
            ->update(['species_id' => $species->id]);

        $this->info("✓ {$updated} animales actualizados con especie '{$species->display_name}'");

        // Mostrar estadísticas
        $this->showStatistics();

        return 0;
    }

    protected function showStatistics(): void
    {
        $this->newLine();
        $this->info('=== Estadísticas de Especies ===');

        Species::with('animals')
            ->get()
            ->each(function ($species) {
                $count = $species->animals()->count();
                $this->line("  {$species->display_name}: {$count} animales");
            });

        $totalAnimals = Animal::count();
        $assignedAnimals = Animal::whereNotNull('species_id')->count();
        $unassignedAnimals = Animal::whereNull('species_id')->count();

        $this->newLine();
        $this->line("Total de animales: {$totalAnimals}");
        $this->line("Con especie asignada: {$assignedAnimals}");
        $this->line("Sin especie: {$unassignedAnimals}");
    }
}
