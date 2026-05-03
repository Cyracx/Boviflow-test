<?php

namespace App\Services;

use App\Models\Animal;
use App\Models\Species;
use Illuminate\Support\Collection;

class SpeciesComparisonService
{
    /**
     * Comparar un animal contra otros de su especie
     */
    public function compareAnimalToSpecies(Animal $animal): array
    {
        if (!$animal->species) {
            return [];
        }

        $speciesAnimals = $animal->species->animals()
            ->where('status', 'active')
            ->where('id', '!=', $animal->id)
            ->get();

        $avgWeight = $speciesAnimals->avg('current_weight');
        $avgGain = $speciesAnimals->avg('daily_weight_gain');
        $avgScore = $speciesAnimals->avg('cached_health_score');

        return [
            'animal_id' => $animal->id,
            'ear_number' => $animal->ear_number,
            'species' => $animal->species->display_name,
            'comparisons' => [
                'weight' => [
                    'current' => round($animal->current_weight, 2),
                    'species_average' => round($avgWeight, 2),
                    'percentile' => $this->calculatePercentile($animal->current_weight, $speciesAnimals->pluck('current_weight')),
                    'status' => $animal->current_weight > $avgWeight ? 'above_average' : 'below_average',
                ],
                'daily_gain' => [
                    'current' => round($animal->daily_weight_gain, 3),
                    'species_average' => round($avgGain, 3),
                    'percentile' => $this->calculatePercentile($animal->daily_weight_gain, $speciesAnimals->pluck('daily_weight_gain')),
                    'status' => $animal->daily_weight_gain > $avgGain ? 'above_average' : 'below_average',
                ],
                'health_score' => [
                    'current' => round($animal->cached_health_score, 1),
                    'species_average' => round($avgScore, 1),
                    'percentile' => $this->calculatePercentile($animal->cached_health_score, $speciesAnimals->pluck('cached_health_score')),
                    'status' => $animal->cached_health_score > $avgScore ? 'above_average' : 'below_average',
                ],
            ],
        ];
    }

    /**
     * Ranking de animales en su especie
     */
    public function getRankingInSpecies(Animal $animal): array
    {
        if (!$animal->species) {
            return [];
        }

        $speciesAnimals = $animal->species->animals()
            ->where('status', 'active')
            ->orderByDesc('daily_weight_gain')
            ->get();

        $rank = $speciesAnimals->search(fn($a) => $a->id === $animal->id);

        return [
            'animal_id' => $animal->id,
            'ear_number' => $animal->ear_number,
            'species' => $animal->species->display_name,
            'rank_by_weight_gain' => $rank + 1,
            'total_in_species' => $speciesAnimals->count(),
            'percentile_rank' => $speciesAnimals->count() > 0
                ? round(((($speciesAnimals->count() - $rank) / $speciesAnimals->count()) * 100), 1)
                : 0,
        ];
    }

    /**
     * Identificar animales con características similares de diferente especie
     */
    public function findComparableAnimalsAcrossSpecies(Animal $animal): Collection
    {
        // Encontrar animales de otra especie con características similares
        // (peso, edad, etc.)

        $targetWeight = $animal->current_weight;
        $tolerance = $targetWeight * 0.15; // 15% de tolerancia

        return Animal::whereNotNull('species_id')
            ->where('species_id', '!=', $animal->species_id)
            ->where('status', 'active')
            ->whereBetween('current_weight', [
                $targetWeight - $tolerance,
                $targetWeight + $tolerance
            ])
            ->get()
            ->map(function ($comparable) use ($animal) {
                return [
                    'id' => $comparable->id,
                    'ear_number' => $comparable->ear_number,
                    'species' => $comparable->species->display_name,
                    'weight' => round($comparable->current_weight, 2),
                    'daily_gain' => round($comparable->daily_weight_gain, 3),
                    'health_score' => $comparable->cached_health_score,
                    'weight_diff_percent' => round((($comparable->current_weight - $animal->current_weight) / $animal->current_weight) * 100, 1),
                ];
            });
    }

    /**
     * Análisis de costo-efectividad por especie
     */
    public function costEffectivenessAnalysis(Species $species): array
    {
        $animals = $species->animals()->where('status', 'active')->get();

        if ($animals->isEmpty()) {
            return [];
        }

        $totalCost = $animals->sum('cached_total_cost');
        $totalWeight = $animals->sum('current_weight');
        $totalGain = $animals->sum('daily_weight_gain');

        return [
            'species' => $species->display_name,
            'animal_count' => $animals->count(),
            'total_investment' => round($totalCost, 2),
            'investment_per_animal' => round($totalCost / $animals->count(), 2),
            'cost_per_kg' => round($totalCost / $totalWeight, 2),
            'total_daily_gain_kg' => round($totalGain, 2),
            'cost_per_kg_daily_gain' => round($totalCost / $totalGain, 2),
            'parameters_support_milking' => $species->parameters->supports_milking,
            'potential_additional_income' => $species->parameters->supports_milking
                ? "Income from milk production"
                : "No milk income",
        ];
    }

    /**
     * Predicción de performance basado en especie y parámetros
     */
    public function predictPerformance(Animal $animal): array
    {
        if (!$animal->species) {
            return [];
        }

        $params = $animal->species->parameters;
        $speciesAnimals = $animal->species->animals()
            ->where('status', 'active')
            ->get();

        $expectedDailyGain = ($params->expected_daily_weight_gain_min + $params->expected_daily_weight_gain_max) / 2;
        $daysOld = $animal->birth_date->diffInDays(now());

        return [
            'animal_id' => $animal->id,
            'species' => $animal->species->display_name,
            'current_status' => [
                'age_days' => $daysOld,
                'current_weight' => round($animal->current_weight, 2),
                'actual_daily_gain' => round($animal->daily_weight_gain, 3),
            ],
            'species_expectations' => [
                'expected_daily_gain' => $expectedDailyGain,
                'performance_ratio' => round($animal->daily_weight_gain / $expectedDailyGain, 2),
                'performing' => $animal->daily_weight_gain >= $expectedDailyGain ? 'on_target' : 'below_target',
            ],
            'predicted_weight_at_1_year' => [
                'min' => round($params->one_year_weight_min, 2),
                'max' => round($params->one_year_weight_max, 2),
                'predicted' => round($animal->birth_weight + ($expectedDailyGain * 365), 2),
            ],
        ];
    }

    /**
     * Calcular percentil de un valor en una colección
     */
    private function calculatePercentile($value, Collection $values): float
    {
        $sorted = $values->filter()->sort()->values();

        if ($sorted->isEmpty()) {
            return 0;
        }

        $position = $sorted->search($value);

        if ($position === false) {
            // Si el valor exacto no existe, encontrar su posición
            $count = 0;
            foreach ($sorted as $v) {
                if ($v < $value) $count++;
            }
            $position = $count;
        }

        return round(($position / $sorted->count()) * 100, 1);
    }
}
