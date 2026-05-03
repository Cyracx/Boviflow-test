<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;
use Illuminate\Support\Facades\Log;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // Actualizar health_scores cada hora
        // Esto es un backup - el cálculo en tiempo real se hace a través del accessor
        $schedule->command('health-scores:update')->hourly();

        // Limpiar caché cada 2 horas para refrescar promedios de especie
        $schedule->command('cache:forget')->everySixHours()
            ->onFailure(function () {
                Log::warning('Cache cleanup failed');
            });
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__ . '/Commands');

        require base_path('routes/console.php');
    }
}
