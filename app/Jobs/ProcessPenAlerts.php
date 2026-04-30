<?php

namespace App\Jobs;

use App\Enums\AlertLevel;
use App\Models\Corral;
use App\Models\Alert;
use App\Models\User;
use App\Services\AlertService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ProcessPenAlerts implements ShouldQueue
{
    use Queueable;

    /**
     * Execute the job.
     */
    public function handle(AlertService $alertService): void
    {
        $corrals = Corral::where('is_active', true)->get();

        foreach ($corrals as $corral) {
            $occupancyPercentage = $corral->getOccupancyPercentageAttribute();
            $currentOccupancy = $corral->getCurrentOccupancyAttribute();
            $capacity = $corral->capacity;
            $admins = User::where('role', 'admin')->get();

            // Critical: >= 95% capacity
            if ($occupancyPercentage >= 95) {
                foreach ($admins as $admin) {
                    Alert::updateOrCreate(
                        [
                            'animal_id' => null,
                            'user_id' => $admin->id,
                            'type' => 'pen_critical',
                        ],
                        [
                            'title' => "[ALERTA] Corral {$corral->name} - CAPACIDAD CRÍTICA",
                            'description' => "El corral '{$corral->name}' está al {$occupancyPercentage}% de capacidad ({$currentOccupancy}/{$capacity} animales).",
                            'scheduled_at' => now(),
                        ]
                    );

                    $alertService->dispatchPenAlert(
                        $admin->id,
                        AlertLevel::CRITICAL,
                        "Corral {$corral->name} - CAPACIDAD CRÍTICA",
                        "Está al {$occupancyPercentage}% ({$currentOccupancy}/{$capacity})",
                        'pen_critical'
                    );
                }
            }
            // High: 80-94% capacity
            elseif ($occupancyPercentage >= 80) {
                foreach ($admins as $admin) {
                    Alert::updateOrCreate(
                        [
                            'animal_id' => null,
                            'user_id' => $admin->id,
                            'type' => 'pen_high',
                        ],
                        [
                            'title' => "[ALERTA] Corral {$corral->name} - Capacidad alta",
                            'description' => "El corral '{$corral->name}' está al {$occupancyPercentage}% de capacidad ({$currentOccupancy}/{$capacity} animales).",
                            'scheduled_at' => now(),
                        ]
                    );

                    $alertService->dispatchPenAlert(
                        $admin->id,
                        AlertLevel::HIGH,
                        "Corral {$corral->name} - Capacidad alta",
                        "{$occupancyPercentage}% ocupado ({$currentOccupancy}/{$capacity})",
                        'pen_high'
                    );
                }
            }
        }
    }
}
