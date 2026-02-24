<?php

namespace App\Jobs;

use App\Models\Alert;
use App\Models\Animal;
use App\Models\User;
use App\Models\HealthRecord;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Carbon\Carbon;

class ProcessHealthAlerts implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // Obtener todos los usuarios administradores
        $admins = User::where('role', 'admin')->get();

        // Verificar animales sin chequeo en más de 3 meses
        $threeMonthsAgo = now()->subMonths(3);
        $animalsWithoutCheckup = Animal::where('status', 'active')
            ->whereDoesntHave('healthRecords', function ($query) use ($threeMonthsAgo) {
                $query->where('record_date', '>=', $threeMonthsAgo);
            })
            ->get();

        foreach ($admins as $admin) {
            foreach ($animalsWithoutCheckup as $animal) {
                // Verificar si ya existe una alerta similar reciente
                $existingAlert = Alert::where('animal_id', $animal->id)
                    ->where('user_id', $admin->id)
                    ->where('type', 'health_checkup')
                    ->where('created_at', '>=', now()->subDays(7))
                    ->first();

                if (!$existingAlert) {
                    Alert::create([
                        'animal_id' => $animal->id,
                        'user_id' => $admin->id,
                        'type' => 'health_checkup',
                        'title' => 'Chequeo médico pendiente',
                        'description' => "El animal {$animal->ear_number} no ha recibido un chequeo médico en más de 3 meses. Se recomienda programar uno pronto.",
                        'scheduled_at' => now(),
                    ]);
                }
            }
        }

        // Verificar próximos partos (próximos 7 días)
        $sevenDaysLater = now()->addDays(7);
        $upcomingBirths = Animal::where('status', 'active')
            ->whereNotNull('calving_date')
            ->where('calving_date', '>=', now())
            ->where('calving_date', '<=', $sevenDaysLater)
            ->get();

        foreach ($admins as $admin) {
            foreach ($upcomingBirths as $animal) {
                // Verificar si ya existe una alerta similar
                $existingAlert = Alert::where('animal_id', $animal->id)
                    ->where('user_id', $admin->id)
                    ->where('type', 'upcoming_birth')
                    ->where('created_at', '>=', now()->subHours(6))
                    ->first();

                if (!$existingAlert) {
                    $daysUntilBirth = $animal->calving_date->diffInDays(now());
                    Alert::create([
                        'animal_id' => $animal->id,
                        'user_id' => $admin->id,
                        'type' => 'upcoming_birth',
                        'title' => 'Upcoming birth',
                        'description' => "Animal {$animal->ear_number} will give birth in {$daysUntilBirth} days ({$animal->calving_date->format('d/m/Y')}). Prepare for monitoring.",
                        'scheduled_at' => now(),
                    ]);
                }
            }
        }

        // Check upcoming vaccines (next 7 days)
        $sevenDaysLater = now()->addDays(7);
        $upcomingVaccines = HealthRecord::where('type', 'vaccination')
            ->where('next_dose_date', '>=', now())
            ->where('next_dose_date', '<=', $sevenDaysLater)
            ->with('animal')
            ->get();

        foreach ($admins as $admin) {
            foreach ($upcomingVaccines as $vaccine) {
                $existingAlert = Alert::where('animal_id', $vaccine->animal_id)
                    ->where('user_id', $admin->id)
                    ->where('type', 'vaccination')
                    ->where('created_at', '>=', now()->subHours(6))
                    ->first();

                if (!$existingAlert) {
                    Alert::create([
                        'animal_id' => $vaccine->animal_id,
                        'user_id' => $admin->id,
                        'type' => 'vaccination',
                        'title' => 'Pending vaccine',
                        'description' => "Animal {$vaccine->animal->ear_number} needs {$vaccine->medication_name} application on {$vaccine->next_dose_date->format('d/m/Y')}.",
                        'scheduled_at' => now(),
                    ]);
                }
            }
        }
    }
}
