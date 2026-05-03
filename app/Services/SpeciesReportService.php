<?php

namespace App\Services;

use App\Models\Animal;
use App\Models\Species;
use Illuminate\Support\Collection;
use Illuminate\Database\Eloquent\Builder;

class SpeciesReportService
{
    /**
     * Obtener estadísticas resumen de una especie
     */
    public function getSpeciesSummary(Species $species): array
    {
        $animals = $species->animals()->where('status', 'active')->get();

        return [
            'species_id' => $species->id,
            'species_name' => $species->display_name,
            'total_animals' => $animals->count(),
            'total_cost' => $animals->sum('cached_total_cost'),
            'average_weight' => $animals->avg('current_weight'),
            'average_age_days' => $animals->map(fn($a) => $a->formatted_age)->average(),
            'average_health_score' => $animals->avg('cached_health_score'),
            'pregnant_count' => $animals->filter(fn($a) => $a->is_pregnant)->count(),
            'male_count' => $animals->where('sex', 'M')->count(),
            'female_count' => $animals->where('sex', 'F')->count(),
        ];
    }

    /**
     * Obtener reportes de todas las especies
     */
    public function getAllSpeciesReports(): Collection
    {
        return Species::active()
            ->with('animals')
            ->get()
            ->map(fn($species) => $this->getSpeciesSummary($species));
    }

    /**
     * Obtener animales de una especie con estadísticas comparativas
     */
    public function getSpeciesAnimalsWithStats(Species $species): Collection
    {
        $animals = $species->animals()
            ->where('status', 'active')
            ->get();

        $avgHealthScore = $animals->avg('cached_health_score');
        $avgWeight = $animals->avg('current_weight');
        $avgGain = $animals->avg('daily_weight_gain');

        return $animals->map(function ($animal) use ($avgHealthScore, $avgWeight, $avgGain) {
            return [
                'id' => $animal->id,
                'ear_number' => $animal->ear_number,
                'sex' => $animal->sex,
                'birth_date' => $animal->birth_date,
                'current_weight' => $animal->current_weight,
                'weight_vs_average' => $animal->current_weight ? (($animal->current_weight - $avgWeight) / $avgWeight * 100) : 0,
                'daily_weight_gain' => $animal->daily_weight_gain,
                'gain_vs_average' => (($animal->daily_weight_gain - $avgGain) / $avgGain * 100),
                'health_score' => $animal->cached_health_score,
                'health_vs_average' => (($animal->cached_health_score - $avgHealthScore) / $avgHealthScore * 100),
                'total_cost' => $animal->cached_total_cost,
                'status' => $animal->status,
            ];
        });
    }

    /**
     * Comparar métricas entre especies
     */
    public function compareSpeciesMetrics(): array
    {
        $species = Species::active()->get();

        return $species->map(function ($sp) {
            $animals = $sp->animals()->where('status', 'active')->get();

            return [
                'species' => $sp->display_name,
                'animal_count' => $animals->count(),
                'avg_weight' => round($animals->avg('current_weight'), 2),
                'avg_daily_gain' => round($animals->avg('daily_weight_gain'), 3),
                'avg_health_score' => round($animals->avg('cached_health_score'), 1),
                'total_investment' => round($animals->sum('cached_total_cost'), 2),
                'cost_per_kg' => $animals->count() > 0
                    ? round($animals->sum('cached_total_cost') / $animals->sum('current_weight'), 2)
                    : 0,
                'parameters' => [
                    'gestation_days' => $sp->parameters->gestation_days_avg,
                    'expected_daily_gain' => $sp->parameters->expected_daily_weight_gain_max,
                    'supports_milking' => $sp->parameters->supports_milking,
                ],
            ];
        })->toArray();
    }

    /**
     * Obtener animales con bajo rendimiento en su especie
     */
    public function getUnderperformingAnimals(Species $species, float $threshold = 0.8): Collection
    {
        $animals = $species->animals()->where('status', 'active')->get();
        $speciesAvgGain = $animals->avg('daily_weight_gain');
        $threshold_gain = $speciesAvgGain * $threshold;

        return $animals->filter(function ($animal) use ($threshold_gain) {
            return ($animal->daily_weight_gain ?? 0) < $threshold_gain;
        });
    }

    /**
     * Obtener mejores animales en su especie
     */
    public function getTopPerformingAnimals(Species $species, int $limit = 10): Collection
    {
        return $species->animals()
            ->where('status', 'active')
            ->orderByDesc('daily_weight_gain')
            ->take($limit)
            ->get()
            ->map(fn($a) => [
                'id' => $a->id,
                'ear_number' => $a->ear_number,
                'daily_weight_gain' => $a->daily_weight_gain,
                'health_score' => $a->cached_health_score,
                'total_cost' => $a->cached_total_cost,
            ]);
    }

    /**
     * Pronóstico de producción por especie
     */
    public function getSpeciesProductionForecast(Species $species): array
    {
        $animals = $species->animals()->where('status', 'active')->get();
        $params = $species->parameters;

        $totalExpectedGain = $animals->count() * $params->expected_daily_weight_gain_max * 30; // 30 días
        $totalExpectedCost = $animals->sum('cached_total_cost');

        return [
            'species' => $species->display_name,
            'expected_monthly_weight_gain_kg' => round($totalExpectedGain, 2),
            'expected_monthly_cost' => round($totalExpectedCost, 2),
            'expected_roi_per_animal' => $animals->count() > 0
                ? round($totalExpectedGain / $animals->count(), 2)
                : 0,
            'milking_capable' => $params->supports_milking,
        ];
    }
}
