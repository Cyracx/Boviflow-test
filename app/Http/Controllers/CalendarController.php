<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use Illuminate\Http\JsonResponse;
use Carbon\Carbon;

class CalendarController extends Controller
{
    /**
     * NIVEL 2.1: Get all herd calendar events
     * Returns: Vaccinations, expected calvings, weigh reminders, dewormers
     */
    public function getEvents(): JsonResponse
    {
        $events = [];

        $activeAnimals = Animal::where('status', 'active')->get();

        foreach ($activeAnimals as $animal) {
            // 1. Próximas vacunas (next_dose_date en health_records)
            $upcomingVaccines = $animal->healthRecords()
                ->where('next_dose_date', '>=', now())
                ->where('next_dose_date', '<=', now()->addMonths(3))
                ->get();

            foreach ($upcomingVaccines as $vaccine) {
                $daysUntil = now()->diffInDays(Carbon::parse($vaccine->next_dose_date));
                $color = $daysUntil <= 7 ? '#dc3545' : '#0d6efd'; // Red if urgent, blue otherwise

                $events[] = [
                    'id' => 'vaccine-' . $vaccine->id,
                    'title' => 'Vacuna - Animal #' . $animal->ear_number,
                    'start' => $vaccine->next_dose_date,
                    'end' => $vaccine->next_dose_date,
                    'backgroundColor' => $color,
                    'borderColor' => $color,
                    'extendedProps' => [
                        'animal_id' => $animal->id,
                        'animal_number' => $animal->ear_number,
                        'type' => 'vaccine',
                        'medication' => $vaccine->medication_name,
                        'daysUntil' => $daysUntil,
                    ],
                ];
            }

            // 2. Partos esperados (insemination_date + 283 days)
            if ($animal->is_pregnant && $animal->gestation_days >= 1) {
                $inseminationDate = $animal->insemination_date ?? $animal->mating_date;

                if ($inseminationDate) {
                    $expectedCalvingDate = Carbon::parse($inseminationDate)->addDays(283);
                    $daysUntilCalving = now()->diffInDays($expectedCalvingDate);

                    // Show calvings within next 3 months
                    if ($daysUntilCalving >= -30 && $daysUntilCalving <= 90) {
                        $color = $daysUntilCalving <= 7 ? '#198754' : '#0dcaf0'; // Green if soon, cyan otherwise

                        $events[] = [
                            'id' => 'calving-' . $animal->id,
                            'title' => 'Parto Esperado - Animal #' . $animal->ear_number,
                            'start' => $expectedCalvingDate->format('Y-m-d'),
                            'end' => $expectedCalvingDate->format('Y-m-d'),
                            'backgroundColor' => $color,
                            'borderColor' => $color,
                            'extendedProps' => [
                                'animal_id' => $animal->id,
                                'animal_number' => $animal->ear_number,
                                'type' => 'calving',
                                'gestation_days' => $animal->gestation_days,
                                'daysUntilCalving' => $daysUntilCalving,
                            ],
                        ];
                    }
                }
            }

            // 3. Recordatorios de pesaje (si > 30 días sin registro)
            $lastWeighDate = $animal->current_weight_date
                ? Carbon::parse($animal->current_weight_date)
                : Carbon::parse($animal->birth_date);

            $daysSinceWeigh = $lastWeighDate->diffInDays(now());

            if ($daysSinceWeigh >= 30) {
                $events[] = [
                    'id' => 'weigh-' . $animal->id,
                    'title' => 'Pesaje Vencido - Animal #' . $animal->ear_number,
                    'start' => now()->format('Y-m-d'),
                    'end' => now()->format('Y-m-d'),
                    'backgroundColor' => '#ff6b6b',
                    'borderColor' => '#ff6b6b',
                    'extendedProps' => [
                        'animal_id' => $animal->id,
                        'animal_number' => $animal->ear_number,
                        'type' => 'weigh',
                        'daysSinceWeigh' => $daysSinceWeigh,
                        'lastWeighDate' => $lastWeighDate->format('Y-m-d'),
                    ],
                ];
            } else if ($daysSinceWeigh >= 25) {
                // Reminder: weighing due soon
                $dueDate = $lastWeighDate->copy()->addDays(30);
                $events[] = [
                    'id' => 'weigh-reminder-' . $animal->id,
                    'title' => 'Pesaje Próximo - Animal #' . $animal->ear_number,
                    'start' => $dueDate->format('Y-m-d'),
                    'end' => $dueDate->format('Y-m-d'),
                    'backgroundColor' => '#ffc107',
                    'borderColor' => '#ffc107',
                    'extendedProps' => [
                        'animal_id' => $animal->id,
                        'animal_number' => $animal->ear_number,
                        'type' => 'weigh_reminder',
                        'daysUntilDue' => now()->diffInDays($dueDate),
                    ],
                ];
            }

            // 4. Desparasitantes vencidos o próximos
            $upcomingDewormer = $animal->healthRecords()
                ->where('type', 'dewormer')
                ->where('next_dose_date', '>=', now())
                ->where('next_dose_date', '<=', now()->addMonths(3))
                ->first();

            if ($upcomingDewormer) {
                $daysUntil = now()->diffInDays(Carbon::parse($upcomingDewormer->next_dose_date));
                $color = $daysUntil <= 7 ? '#fd7e14' : '#20c997'; // Orange if urgent, teal otherwise

                $events[] = [
                    'id' => 'dewormer-' . $upcomingDewormer->id,
                    'title' => '🪱 Desparasitante - Animal #' . $animal->ear_number,
                    'start' => $upcomingDewormer->next_dose_date,
                    'end' => $upcomingDewormer->next_dose_date,
                    'backgroundColor' => $color,
                    'borderColor' => $color,
                    'extendedProps' => [
                        'animal_id' => $animal->id,
                        'animal_number' => $animal->ear_number,
                        'type' => 'dewormer',
                        'medication' => $upcomingDewormer->medication_name,
                        'daysUntil' => $daysUntil,
                    ],
                ];
            }
        }

        return response()->json($events);
    }
}
