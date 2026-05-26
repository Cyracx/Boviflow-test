<?php

namespace App\Jobs;

use App\Services\HealthScoreCacheService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class UpdateHealthScoreCacheJob implements ShouldQueue
{
    use Queueable;



    public function __construct()
    {

    }



    public function handle(HealthScoreCacheService $cacheService): void
    {
        try {
            Log::info('Starting health score cache update...');

            $updated = $cacheService->updateAllHealthScores();

            Log::info("Health score cache updated for {$updated} animals");
        } catch (\Exception $e) {
            Log::error('Error updating health score cache: ' . $e->getMessage());
            throw $e;
        }
    }
}
