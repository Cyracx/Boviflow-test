<?php

namespace App\Services;

use App\Models\Animal;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class HealthScoreCacheService
{


    public function updateAllHealthScores(): int
    {
        $updated = 0;

        Animal::where('status', 'active')
            ->chunk(100, function ($animals) use (&$updated) {
                foreach ($animals as $animal) {
                    $score = $this->calculateHealthScore($animal);
                    $animal->update([
                        'cached_health_score' => $score,
                        'cached_at' => now()
                    ]);
                    $updated++;
                }
            });

        return $updated;
    }



    public function updateHealthScore(Animal $animal): void
    {
        $score = $this->calculateHealthScore($animal);
        $animal->update([
            'cached_health_score' => $score,
            'cached_at' => now()
        ]);
    }



    private function calculateHealthScore(Animal $animal): int
    {
        $score = 100;


        $lastHealthCheck = DB::table('health_records')
            ->where('animal_id', $animal->id)
            ->orderBy('record_date', 'desc')
            ->value('record_date');

        if (!$lastHealthCheck || Carbon::parse($lastHealthCheck)->diffInMonths(now()) > 3) {
            $score -= 20;
        }


        $thisAnimalHealthCost = DB::table('health_records')
            ->where('animal_id', $animal->id)
            ->sum('cost');


        $speciesAvgHealthCost = $this->getSpeciesAverageHealthCost($animal);

        if ($speciesAvgHealthCost > 0 && $thisAnimalHealthCost > ($speciesAvgHealthCost * 1.2)) {
            $score -= 10;
        }


        $overdueVaccines = DB::table('health_records')
            ->where('animal_id', $animal->id)
            ->where('next_dose_date', '<', now())
            ->count();

        $score -= ($overdueVaccines * 15);


        if ($animal->daily_weight_gain !== null && $animal->daily_weight_gain > 0) {
            $speciesAvgGain = $this->getSpeciesAverageDailyGain($animal);

            if ($speciesAvgGain > 0 && $animal->daily_weight_gain < ($speciesAvgGain * 0.8)) {
                $score -= 10;
            }
        }


        $lastFeedRecord = DB::table('feed_records')
            ->where('animal_id', $animal->id)
            ->orderBy('record_date', 'desc')
            ->value('record_date');

        if (!$lastFeedRecord || Carbon::parse($lastFeedRecord)->diffInDays(now()) > 30) {
            $score -= 15;
        }

        return max(0, min(100, (int) round($score)));
    }



    private function getSpeciesAverageDailyGain(Animal $animal): float
    {
        $cacheKey = 'species_avg_daily_gain_' . ($animal->species_id ?? 'null');

        return cache()->remember($cacheKey, 3600, function () use ($animal) {
            $query = Animal::where('status', 'active')
                ->select(['id', 'birth_date', 'birth_weight', 'current_weight', 'current_weight_date']);


            if ($animal->species_id) {
                $query->where('species_id', $animal->species_id);
            } else {

                $query->whereNull('species_id');
            }

            $animals = $query->get();

            if ($animals->isEmpty()) {
                return 0;
            }

            $totalGain = $animals->sum(function ($a) {
                if (!$a->current_weight || !$a->birth_date) {
                    return 0;
                }

                $endDate = $a->current_weight_date ? Carbon::parse($a->current_weight_date) : now();
                $ageInDays = Carbon::parse($a->birth_date)->diffInDays($endDate);

                if ($ageInDays === 0) {
                    return 0;
                }

                return ($a->current_weight - $a->birth_weight) / $ageInDays;
            });

            return round($totalGain / $animals->count(), 3);
        });
    }



    private function getSpeciesAverageHealthCost(Animal $animal): float
    {
        $cacheKey = 'species_avg_health_cost_' . ($animal->species_id ?? 'null');

        return cache()->remember($cacheKey, 3600, function () use ($animal) {
            $query = DB::table('health_records')
                ->join('animals', 'health_records.animal_id', '=', 'animals.id')
                ->where('animals.status', 'active');


            if ($animal->species_id) {
                $query->where('animals.species_id', $animal->species_id);
            } else {

                $query->whereNull('animals.species_id');
            }

            return (float) ($query->avg('health_records.cost') ?? 0);
        });
    }



    private function getHerdAverageDailyGain(): float
    {
        return cache()->remember('herd_avg_daily_gain', 3600, function () {
            $animals = Animal::where('status', 'active')
                ->select(['id', 'birth_date', 'birth_weight', 'current_weight', 'current_weight_date'])
                ->get();

            if ($animals->isEmpty()) {
                return 0;
            }

            $totalGain = $animals->sum(function ($animal) {
                if (!$animal->current_weight || !$animal->birth_date) {
                    return 0;
                }

                $endDate = $animal->current_weight_date ? Carbon::parse($animal->current_weight_date) : now();
                $ageInDays = Carbon::parse($animal->birth_date)->diffInDays($endDate);

                if ($ageInDays === 0) {
                    return 0;
                }

                return ($animal->current_weight - $animal->birth_weight) / $ageInDays;
            });

            return round($totalGain / $animals->count(), 3);
        });
    }



    public function updateTotalCost(Animal $animal): void
    {
        $healthCost = DB::table('health_records')
            ->where('animal_id', $animal->id)
            ->sum('cost') ?? 0;

        $feedCost = DB::table('feed_records')
            ->where('animal_id', $animal->id)
            ->sum('cost') ?? 0;

        $animal->update([
            'cached_total_cost' => $healthCost + $feedCost,
            'cached_at' => now()
        ]);
    }



    public function updateAllTotalCosts(): int
    {
        $updated = 0;

        Animal::chunk(100, function ($animals) use (&$updated) {
            foreach ($animals as $animal) {
                $this->updateTotalCost($animal);
                $updated++;
            }
        });

        return $updated;
    }
}
