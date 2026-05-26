<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Animal;
use Illuminate\Support\Facades\Log;

class UpdateHealthScoresCommand extends Command
{


    protected $signature = 'health-scores:update';



    protected $description = 'Actualizar health_scores en tiempo real para todos los animales';



    public function handle(): int
    {
        try {

            $animals = Animal::where('status', 'active')->get();

            $count = 0;
            foreach ($animals as $animal) {

                $score = $animal->health_score;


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
