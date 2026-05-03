<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use App\Models\ReproductiveRecord;
use App\Models\MilkRecord;

class RestoreDeletedRecordsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'restore:records {model?} {--force} {--id=} {--ear-number=}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Ver y restaurar registros eliminados (soft deletes)';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $models = [
            'animal' => Animal::class,
            'health' => HealthRecord::class,
            'feed' => FeedRecord::class,
            'reproductive' => ReproductiveRecord::class,
            'milk' => MilkRecord::class,
        ];

        $modelInput = $this->argument('model');
        $id = $this->option('id');
        $earNumber = $this->option('ear-number');
        $force = $this->option('force');

        // Si no especifica modelo, mostrar menú
        if (!$modelInput) {
            $modelInput = $this->choice(
                'Selecciona el tipo de registro a recuperar:',
                array_keys($models)
            );
        }

        if (!isset($models[$modelInput])) {
            $this->error("Modelo no válido: {$modelInput}");
            return self::FAILURE;
        }

        $modelClass = $models[$modelInput];
        $query = $modelClass::onlyTrashed();

        // Filtrar por ID si se proporciona
        if ($id) {
            $query->where('id', $id);
        }

        // Filtrar por ear_number si se proporciona (solo para animales)
        if ($earNumber && $modelClass === Animal::class) {
            $query->where('ear_number', $earNumber);
        }

        $deleted = $query->get();

        if ($deleted->isEmpty()) {
            $this->info("No hay registros eliminados de tipo: {$modelInput}");
            return self::SUCCESS;
        }

        // Mostrar registros eliminados
        $this->newLine();
        $this->info("=== Registros Eliminados ===");
        $this->line("Total: " . $deleted->count());
        $this->newLine();

        foreach ($deleted as $record) {
            $display = $this->getDisplayName($record, $modelClass);
            $deletedAt = $record->deleted_at ? $record->deleted_at->format('Y-m-d H:i:s') : 'N/A';
            $this->line("ID: {$record->id} | {$display} | Eliminado: {$deletedAt}");
        }

        $this->newLine();

        // Si es --force, restaurar directamente
        if ($force) {
            $restored = $query->restore();
            $this->info("✓ {$restored} registros restaurados correctamente");
            return self::SUCCESS;
        }

        // Preguntar si restaurar
        if ($this->confirm('¿Restaurar estos registros?')) {
            $restored = $modelClass::onlyTrashed()
                ->where(function ($q) use ($id, $earNumber, $modelClass) {
                    if ($id) {
                        $q->where('id', $id);
                    }
                    if ($earNumber && $modelClass === Animal::class) {
                        $q->where('ear_number', $earNumber);
                    }
                })
                ->restore();

            $this->info("✓ {$restored} registros restaurados correctamente");
        } else {
            $this->info("Operación cancelada");
        }

        return self::SUCCESS;
    }

    /**
     * Obtener nombre legible del registro
     */
    private function getDisplayName($record, $modelClass): string
    {
        if ($modelClass === Animal::class) {
            return "Animal: {$record->ear_number}";
        } elseif ($modelClass === HealthRecord::class) {
            $animal = Animal::withTrashed()->find($record->animal_id);
            $name = $animal ? $animal->ear_number : 'Unknown';
            return "Registro de Salud: {$name}";
        } elseif ($modelClass === FeedRecord::class) {
            $animal = Animal::withTrashed()->find($record->animal_id);
            $name = $animal ? $animal->ear_number : 'Unknown';
            return "Registro de Alimentación: {$name}";
        } elseif ($modelClass === ReproductiveRecord::class) {
            $animal = Animal::withTrashed()->find($record->animal_id);
            $name = $animal ? $animal->ear_number : 'Unknown';
            return "Registro Reproductivo: {$name}";
        } elseif ($modelClass === MilkRecord::class) {
            $animal = Animal::withTrashed()->find($record->animal_id);
            $name = $animal ? $animal->ear_number : 'Unknown';
            return "Registro de Ordeño: {$name}";
        }

        return "Registro ID: {$record->id}";
    }
}
