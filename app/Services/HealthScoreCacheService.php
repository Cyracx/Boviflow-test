<?php

namespace App\Services;

use App\Models\Animal;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class HealthScoreCacheService
{
    /**
     * Calcula y cachea el health_score para todos los animales activos
     * Debe ejecutarse en un Job asincrónico
     */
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

    /**
     * Actualiza el health_score para un animal específico
     */
    public function updateHealthScore(Animal $animal): void
    {
        $score = $this->calculateHealthScore($animal);
        $animal->update([
            'cached_health_score' => $score,
            'cached_at' => now()
        ]);
    }

    /**
     * Calcula el health_score basado en múltiples métricas
     * Algoritmo:
     * - Base: 100 puntos
     * - -20 si no hay chequeo médico en 3 meses
     * - -10 si costos de salud > 120% del promedio de su especie
     * - -15 por cada vacuna vencida
     * - -10 si ganancia de peso < 80% del promedio de su especie
     * - -15 si no hay registro de alimentación en 30 días
     */
    private function calculateHealthScore(Animal $animal): int
    {
        $score = 100;

        // 1. Chequeo médico reciente
        $lastHealthCheck = DB::table('health_records')
            ->where('animal_id', $animal->id)
            ->orderBy('record_date', 'desc')
            ->value('record_date');

        if (!$lastHealthCheck || Carbon::parse($lastHealthCheck)->diffInMonths(now()) > 3) {
            $score -= 20;
        }

        // 2. Costos de salud comparado con su especie
        $thisAnimalHealthCost = DB::table('health_records')
            ->where('animal_id', $animal->id)
            ->sum('cost');

        // Comparar con el promedio de su especie (si tiene especie definida)
        $speciesAvgHealthCost = $this->getSpeciesAverageHealthCost($animal);

        if ($speciesAvgHealthCost > 0 && $thisAnimalHealthCost > ($speciesAvgHealthCost * 1.2)) {
            $score -= 10;
        }

        // 3. Vacunas vencidas
        $overdueVaccines = DB::table('health_records')
            ->where('animal_id', $animal->id)
            ->where('next_dose_date', '<', now())
            ->count();

        $score -= ($overdueVaccines * 15);

        // 4. Ganancia de peso comparado con su especie
        if ($animal->daily_weight_gain !== null && $animal->daily_weight_gain > 0) {
            $speciesAvgGain = $this->getSpeciesAverageDailyGain($animal);

            if ($speciesAvgGain > 0 && $animal->daily_weight_gain < ($speciesAvgGain * 0.8)) {
                $score -= 10;
            }
        }

        // 5. Registros de alimentación recientes
        $lastFeedRecord = DB::table('feed_records')
            ->where('animal_id', $animal->id)
            ->orderBy('record_date', 'desc')
            ->value('record_date');

        if (!$lastFeedRecord || Carbon::parse($lastFeedRecord)->diffInDays(now()) > 30) {
            $score -= 15;
        }

        return max(0, min(100, (int) round($score)));
    }

    /**
     * Obtiene la ganancia de peso promedio para la especie del animal
     */
    private function getSpeciesAverageDailyGain(Animal $animal): float
    {
        $cacheKey = 'species_avg_daily_gain_' . ($animal->species_id ?? 'null');

        return cache()->remember($cacheKey, 3600, function () use ($animal) {
            $query = Animal::where('status', 'active')
                ->select(['id', 'birth_date', 'birth_weight', 'current_weight', 'current_weight_date']);

            // Si el animal tiene especie, comparar solo con su especie
            if ($animal->species_id) {
                $query->where('species_id', $animal->species_id);
            } else {
                // Fallback: comparar solo con animales sin especie (retrocompatibilidad)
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

    /**
     * Obtiene el costo promedio de salud para la especie del animal
     */
    private function getSpeciesAverageHealthCost(Animal $animal): float
    {
        $cacheKey = 'species_avg_health_cost_' . ($animal->species_id ?? 'null');

        return cache()->remember($cacheKey, 3600, function () use ($animal) {
            $query = DB::table('health_records')
                ->join('animals', 'health_records.animal_id', '=', 'animals.id')
                ->where('animals.status', 'active');

            // Si el animal tiene especie, comparar solo con su especie
            if ($animal->species_id) {
                $query->where('animals.species_id', $animal->species_id);
            } else {
                // Fallback: comparar solo con animales sin especie (retrocompatibilidad)
                $query->whereNull('animals.species_id');
            }

            return (float) ($query->avg('health_records.cost') ?? 0);
        });
    }

    /**
     * DEPRECADO: Mantener para retrocompatibilidad
     * Obtiene la ganancia de peso promedio del rebaño (caché de 1 hora)
     */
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

    /**
     * Cachea los costos totales (salud + alimentación) para un animal
     */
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

    /**
     * Actualiza todos los costos cacheados
     */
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
