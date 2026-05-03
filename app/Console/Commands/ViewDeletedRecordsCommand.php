<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use App\Models\ReproductiveRecord;
use App\Models\MilkRecord;

class ViewDeletedRecordsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'deleted:summary';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Ver resumen de todos los registros eliminados en el sistema';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->newLine();
        $this->info('═══════════════════════════════════════════════════════');
        $this->info('          RESUMEN DE REGISTROS ELIMINADOS');
        $this->info('═══════════════════════════════════════════════════════');
        $this->newLine();

        $totalDeleted = 0;

        // Animales
        $deletedAnimals = Animal::onlyTrashed()->count();
        $totalDeleted += $deletedAnimals;
        $this->line("🐄 Animales eliminados:         <fg=red>{$deletedAnimals}</>");
        if ($deletedAnimals > 0) {
            Animal::onlyTrashed()->each(function ($animal) {
                $deletedAt = $animal->deleted_at->format('Y-m-d H:i:s');
                $this->line("   → {$animal->ear_number} (eliminado: {$deletedAt})");
            });
        }
        $this->newLine();

        // Registros de Salud
        $deletedHealth = HealthRecord::onlyTrashed()->count();
        $totalDeleted += $deletedHealth;
        $this->line("🏥 Registros de Salud eliminados: <fg=red>{$deletedHealth}</>");
        if ($deletedHealth > 0) {
            HealthRecord::onlyTrashed()->with('animal')->limit(5)->each(function ($record) {
                $animal = $record->animal ? $record->animal->ear_number : 'Unknown';
                $deletedAt = $record->deleted_at->format('Y-m-d H:i:s');
                $this->line("   → {$animal} - {$record->record_type} (eliminado: {$deletedAt})");
            });
            if ($deletedHealth > 5) {
                $this->line("   ... y " . ($deletedHealth - 5) . " más");
            }
        }
        $this->newLine();

        // Registros de Alimentación
        $deletedFeed = FeedRecord::onlyTrashed()->count();
        $totalDeleted += $deletedFeed;
        $this->line("🌾 Registros de Alimentación eliminados: <fg=red>{$deletedFeed}</>");
        if ($deletedFeed > 0) {
            FeedRecord::onlyTrashed()->with('animal')->limit(5)->each(function ($record) {
                $animal = $record->animal ? $record->animal->ear_number : 'Unknown';
                $deletedAt = $record->deleted_at->format('Y-m-d H:i:s');
                $this->line("   → {$animal} - {$record->food_type} (eliminado: {$deletedAt})");
            });
            if ($deletedFeed > 5) {
                $this->line("   ... y " . ($deletedFeed - 5) . " más");
            }
        }
        $this->newLine();

        // Registros Reproductivos
        $deletedReproductive = ReproductiveRecord::onlyTrashed()->count();
        $totalDeleted += $deletedReproductive;
        $this->line("👶 Registros Reproductivos eliminados: <fg=red>{$deletedReproductive}</>");
        if ($deletedReproductive > 0) {
            ReproductiveRecord::onlyTrashed()->with('animal')->limit(5)->each(function ($record) {
                $animal = $record->animal ? $record->animal->ear_number : 'Unknown';
                $deletedAt = $record->deleted_at->format('Y-m-d H:i:s');
                $this->line("   → {$animal} (eliminado: {$deletedAt})");
            });
            if ($deletedReproductive > 5) {
                $this->line("   ... y " . ($deletedReproductive - 5) . " más");
            }
        }
        $this->newLine();

        // Registros de Ordeño
        $deletedMilk = MilkRecord::onlyTrashed()->count();
        $totalDeleted += $deletedMilk;
        $this->line("🥛 Registros de Ordeño eliminados: <fg=red>{$deletedMilk}</>");
        if ($deletedMilk > 0) {
            MilkRecord::onlyTrashed()->with('animal')->limit(5)->each(function ($record) {
                $animal = $record->animal ? $record->animal->ear_number : 'Unknown';
                $deletedAt = $record->deleted_at->format('Y-m-d H:i:s');
                $this->line("   → {$animal} (eliminado: {$deletedAt})");
            });
            if ($deletedMilk > 5) {
                $this->line("   ... y " . ($deletedMilk - 5) . " más");
            }
        }
        $this->newLine();

        // Total
        $this->info('═══════════════════════════════════════════════════════');
        if ($totalDeleted === 0) {
            $this->info('✓ No hay registros eliminados en el sistema');
        } else {
            $this->warn("⚠️  TOTAL: {$totalDeleted} registros eliminados");
            $this->newLine();
            $this->line('Para recuperar registros, usa:');
            $this->line('  <fg=green>php artisan restore:records</> - Menú interactivo');
            $this->line('  <fg=green>php artisan restore:records animal</> - Recuperar animales');
            $this->line('  <fg=green>php artisan restore:records health</> - Recuperar registros de salud');
        }
        $this->info('═══════════════════════════════════════════════════════');
        $this->newLine();

        return self::SUCCESS;
    }
}
