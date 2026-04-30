<?php

namespace App\Jobs;

use App\Models\Animal;
use App\Services\AlertService;
use App\Services\HealthScoreCacheService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcessHealthAlerts implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Execute the job - Run automated alert checks
     * Optimizado: Primero cachea health scores, luego evalúa alertas
     */
    public function handle(AlertService $alertService, HealthScoreCacheService $cacheService): void
    {
        try {
            Log::info('Starting health alerts job...');

            // 1. Actualizar cachés de health_score primero (en chunks)
            $updated = $cacheService->updateAllHealthScores();
            Log::info("Health scores cached for {$updated} animals");

            // 2. Ejecutar todas las verificaciones de alertas (sin N+1 queries)
            $alertService->checkHealthAlerts();
            $alertService->checkBreedingAlerts();
            $alertService->checkVaccineAlerts();

            Log::info('Health alerts job completed successfully');
        } catch (\Exception $e) {
            Log::error('Error in ProcessHealthAlerts: ' . $e->getMessage());
            throw $e;
        }
    }
}
