<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Animal;
use Illuminate\Support\Facades\Log;

class UpdateHealthScoresCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'health-scores:update';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Actualizar health_scores en tiempo real para todos los animales';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        try {
            // Obtener todos los animales activos
            $animals = Animal::where('status', 'active')->get();

            $count = 0;
            foreach ($animals as $animal) {
                // Acceder al accessor health_score fuerza el cálculo
                $score = $animal->health_score;

                // Actualizar cached_health_score
                $animal->update([
                    'cached_health_score' => $score,
                    'cached_at' => now()
                ]);
                $count++;
            }

            Log::info("Health scores actualizados para {$count} animales");
            $this->info("✓ Health scores actualizados para {$count} animales");

            return self::SUCCESS;
        } catch (\Exception $e) {
            Log::error("Error al actualizar health_scores: " . $e->getMessage());
            $this->error("✗ Error: " . $e->getMessage());

            return self::FAILURE;
        }
    }
}
