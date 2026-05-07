<?php

namespace App\Jobs;

use App\Mail\WeeklySummaryMail;
use App\Models\Animal;
use App\Models\User;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendWeeklySummary
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $admin = User::where('role', 'admin')->first();

        if (!$admin || !$admin->email_verified_at) {
            return;
        }

        // Prepare summary data for all animals
        $summaryData = $this->prepareSummary();

        // Send email
        try {
            \Illuminate\Support\Facades\Mail::to($admin)->send(new WeeklySummaryMail($admin, $summaryData));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('SendWeeklySummary: Error al enviar correo semanal: ' . $e->getMessage());
        }
    }

    private function prepareSummary(): array
    {
        $activeAnimals = Animal::where('status', 'active')->get();
        $pendingVaccines = 0;
        $upcomingVaccines = [];

        foreach ($activeAnimals as $animal) {
            $vencidas = $animal->healthRecords()
                ->where('next_dose_date', '>', now())
                ->where('next_dose_date', '<=', now()->addDays(7))
                ->get();

            if ($vencidas->count() > 0) {
                $pendingVaccines += $vencidas->count();
                $upcomingVaccines[] = [
                    'animal' => $animal->ear_number,
                    'count' => $vencidas->count(),
                ];
            }
        }

        // Expected calvings
        $expectedCalvings = $activeAnimals
            ->filter(function ($animal) {
                return $animal->is_pregnant &&
                    $animal->gestation_days >= 270 &&
                    $animal->gestation_days <= 300;
            })
            ->count();

        // Low performance animals (health_score < 60)
        $lowPerformers = $activeAnimals
            ->filter(function ($animal) {
                return $animal->health_score < 60;
            })
            ->count();

        // Weekly spending (expenses from this week's records)
        $startOfWeek = now()->startOfWeek();
        $endOfWeek = now()->endOfWeek();

        $weeklySpending = 0;
        foreach ($activeAnimals as $animal) {
            $healthCost = $animal->healthRecords()
                ->whereBetween('created_at', [$startOfWeek, $endOfWeek])
                ->sum('cost');

            $feedCost = $animal->feedRecords()
                ->whereBetween('created_at', [$startOfWeek, $endOfWeek])
                ->sum('cost');

            $weeklySpending += ($healthCost + $feedCost);
        }

        return [
            'totalAnimals' => $activeAnimals->count(),
            'pendingVaccines' => $pendingVaccines,
            'upcomingVaccines' => $upcomingVaccines,
            'expectedCalvings' => $expectedCalvings,
            'lowPerformers' => $lowPerformers,
            'weeklySpending' => $weeklySpending,
        ];
    }
}
