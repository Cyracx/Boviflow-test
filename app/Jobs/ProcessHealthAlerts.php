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



    public function handle(AlertService $alertService, HealthScoreCacheService $cacheService): void
    {
        try {
            Log::info('Starting health alerts job...');


            $updated = $cacheService->updateAllHealthScores();
            Log::info("Health scores cached for {$updated} animals");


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
