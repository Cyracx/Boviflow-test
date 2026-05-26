<?php

namespace App\Services;

use App\Models\Animal;
use App\Models\Species;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;



class ProfitabilityMetricsService
{
    protected SpeciesService $speciesService;

    public function __construct(SpeciesService $speciesService)
    {
        $this->speciesService = $speciesService;
    }



    public function calculateProfitabilityScore(Animal $animal): array
    {
        $score = 100;
        $breakdown = [];


        $weightGainAnalysis = $this->analyzeWeightGain($animal);
        $score += $weightGainAnalysis['impact'];
        $breakdown['weight_gain'] = $weightGainAnalysis;


        $costAnalysis = $this->analyzeCostPerKgGained($animal);
        $score += $costAnalysis['impact'];
        $breakdown['cost_per_kg'] = $costAnalysis;


        if ($animal->species?->supportsReproduction()) {
            $reproductiveAnalysis = $this->analyzeReproductiveEfficiency($animal);
            $score += $reproductiveAnalysis['impact'];
            $breakdown['reproductive'] = $reproductiveAnalysis;
        }


        $healthAnalysis = $this->analyzeHealthHistory($animal);
        $score += $healthAnalysis['impact'];
        $breakdown['health'] = $healthAnalysis;


        $finalScore = max(0, min(100, (int) round($score)));

        return [
            'score' => $finalScore,
            'breakdown' => $breakdown,
            'classification' => $this->classifyProfitability($finalScore),
        ];
    }



    private function analyzeWeightGain(Animal $animal): array
    {
        if (!$animal->daily_weight_gain || !$animal->species) {
            return [
                'value' => $animal->daily_weight_gain ?? 0,
                'status' => 'unknown',
                'impact' => 0,
                'message' => 'Sin datos de especie o ganancia de peso',
            ];
        }

        $gain = $animal->daily_weight_gain;
        $range = $animal->species->getDailyWeightGainRange();


        $rangeSize = $range['max'] - $range['min'];
        $midpoint = ($range['min'] + $range['max']) / 2;

        if ($gain < $range['min']) {
            $percentBelowMin = (($range['min'] - $gain) / $range['min']) * 100;
            $impact = -20 * min(1, $percentBelowMin / 50);

            return [
                'value' => $gain,
                'expected_range' => $range,
                'status' => 'below_normal',
                'impact' => (int) $impact,
                'message' => "Ganancia por debajo del rango esperado para {$animal->species->display_name}",
            ];
        }

        if ($gain > $range['max']) {
            $percentAboveMax = (($gain - $range['max']) / $range['max']) * 100;
            $impact = 10 * min(1, $percentAboveMax / 50);

            return [
                'value' => $gain,
                'expected_range' => $range,
                'status' => 'above_normal',
                'impact' => (int) $impact,
                'message' => "Ganancia excepcional para {$animal->species->display_name}",
            ];
        }


        $percentOfMidpoint = ($gain / $midpoint) * 100;
        $normalizedPercent = min(100, $percentOfMidpoint);
        $impact = ($normalizedPercent / 100) * 10;

        return [
            'value' => $gain,
            'expected_range' => $range,
            'status' => 'normal',
            'impact' => (int) $impact,
            'message' => "Ganancia dentro del rango esperado para {$animal->species->display_name}",
        ];
    }



    private function analyzeCostPerKgGained(Animal $animal): array
    {
        if (!$animal->daily_weight_gain || $animal->daily_weight_gain == 0 || !$animal->cached_total_cost) {
            return [
                'value' => 0,
                'status' => 'unknown',
                'impact' => 0,
                'message' => 'Sin datos suficientes',
            ];
        }


        $ageInDays = $animal->birth_date ? Carbon::parse($animal->birth_date)->diffInDays(now()) : 1;
        $totalKgGained = $animal->daily_weight_gain * $ageInDays;
        $costPerKg = $totalKgGained > 0 ? ($animal->cached_total_cost / $totalKgGained) : 0;


        $speciesAvgCostPerKg = $this->getSpeciesAverageCostPerKg($animal->species);

        if ($speciesAvgCostPerKg == 0) {
            return [
                'value' => $costPerKg,
                'status' => 'unknown',
                'impact' => 0,
                'message' => 'Sin referencia de la especie',
            ];
        }

        $percentOfAverage = ($costPerKg / $speciesAvgCostPerKg) * 100;

        if ($percentOfAverage < 80) {
            $impact = 15;
            $status = 'excellent';
            $message = 'Costo muy eficiente';
        } elseif ($percentOfAverage < 100) {
            $impact = 5;
            $status = 'good';
            $message = 'Costo eficiente';
        } elseif ($percentOfAverage < 120) {
            $impact = -5;
            $status = 'average';
            $message = 'Costo promedio';
        } else {
            $impact = -15;
            $status = 'poor';
            $message = 'Costo elevado';
        }

        return [
            'value' => round($costPerKg, 2),
            'species_average' => round($speciesAvgCostPerKg, 2),
            'percent_of_average' => round($percentOfAverage, 1),
            'status' => $status,
            'impact' => $impact,
            'message' => $message,
        ];
    }



    private function analyzeReproductiveEfficiency(Animal $animal): array
    {
        $impact = 0;
        $message = 'Sin historial reproductivo';


        if ($animal->sex === 'F' && !$animal->calving_date) {
            $ageInDays = $animal->birth_date ? Carbon::parse($animal->birth_date)->diffInDays(now()) : 0;
            $minMaturityDays = $animal->species?->parameters->sexual_maturity_days_min ?? 450;

            if ($ageInDays >= $minMaturityDays) {
                $impact = -10;
                $message = 'Hembra en edad reproductiva sin descendencia registrada';
            }
        }


        if ($animal->calving_date) {
            $daysSinceCalving = Carbon::parse($animal->calving_date)->diffInDays(now());
            $expectedInterval = 365;

            if ($daysSinceCalving > $expectedInterval * 1.5) {
                $impact = -10;
                $message = 'Intervalo entre partos muy largo';
            } else {
                $impact = 5;
                $message = 'Eficiencia reproductiva aceptable';
            }
        }

        return [
            'status' => $impact >= 5 ? 'good' : 'average',
            'impact' => $impact,
            'message' => $message,
        ];
    }



    private function analyzeHealthHistory(Animal $animal): array
    {
        $impact = 0;
        $message = 'Historial de salud adecuado';


        $recentHealthRecords = DB::table('health_records')
            ->where('animal_id', $animal->id)
            ->where('record_date', '>=', now()->subMonths(6))
            ->count();

        if ($recentHealthRecords == 0) {
            $impact = -10;
            $message = 'Sin registros de salud en los últimos 6 meses';
        } elseif ($recentHealthRecords < 2) {
            $impact = -5;
            $message = 'Pocos registros de seguimiento de salud';
        } else {
            $impact = 5;
            $message = 'Seguimiento de salud adecuado';
        }


        $overdueVaccines = DB::table('health_records')
            ->where('animal_id', $animal->id)
            ->where('next_dose_date', '<', now())
            ->count();

        if ($overdueVaccines > 0) {
            $impact -= 10 * min(2, $overdueVaccines);
            $message .= " ({$overdueVaccines} vacunas vencidas)";
        }

        return [
            'recent_records' => $recentHealthRecords,
            'overdue_vaccines' => $overdueVaccines,
            'status' => $impact >= 0 ? 'good' : 'poor',
            'impact' => $impact,
            'message' => $message,
        ];
    }



    private function getSpeciesAverageCostPerKg(Species $species): float
    {
        $cacheKey = 'species_avg_cost_per_kg_' . $species->id;

        return cache()->remember($cacheKey, 86400, function () use ($species) {
            $animals = Animal::where('status', 'active')
                ->where('species_id', $species->id)
                ->whereNotNull('daily_weight_gain')
                ->whereNotNull('cached_total_cost')
                ->where('daily_weight_gain', '>', 0)
                ->where('cached_total_cost', '>', 0)
                ->get();

            if ($animals->isEmpty()) {
                return 0;
            }

            $totalCostPerKg = $animals->sum(function ($animal) {
                if (!$animal->birth_date) return 0;

                $ageInDays = Carbon::parse($animal->birth_date)->diffInDays(now());
                $totalKgGained = $animal->daily_weight_gain * $ageInDays;

                return $totalKgGained > 0 ? ($animal->cached_total_cost / $totalKgGained) : 0;
            });

            return round($totalCostPerKg / $animals->count(), 2);
        });
    }



    private function classifyProfitability(int $score): string
    {
        return match (true) {
            $score >= 90 => 'Excelente',
            $score >= 75 => 'Buena',
            $score >= 60 => 'Aceptable',
            $score >= 40 => 'Regular',
            default => 'Pobre',
        };
    }



    public function updateProfitabilityScore(Animal $animal): void
    {
        $metrics = $this->calculateProfitabilityScore($animal);



    }



    public function compareWithSpecies(Animal $animal): array
    {
        if (!$animal->species) {
            return ['error' => 'Animal sin especie definida'];
        }

        $speciesAnimals = Animal::where('species_id', $animal->species_id)
            ->where('status', 'active')
            ->limit(10)
            ->get();

        $comparisons = $speciesAnimals->map(function ($other) {
            return [
                'id' => $other->id,
                'ear_number' => $other->ear_number,
                'daily_weight_gain' => $other->daily_weight_gain ?? 0,
                'cost_per_kg' => $this->calculateCostPerKg($other),
            ];
        })->toArray();

        return [
            'animal_id' => $animal->id,
            'species' => $animal->species->display_name,
            'peer_comparison' => $comparisons,
            'your_metrics' => [
                'daily_weight_gain' => $animal->daily_weight_gain ?? 0,
                'cost_per_kg' => $this->calculateCostPerKg($animal),
            ],
        ];
    }



    private function calculateCostPerKg(Animal $animal): float
    {
        if (!$animal->daily_weight_gain || $animal->daily_weight_gain == 0 || !$animal->cached_total_cost) {
            return 0;
        }

        $ageInDays = $animal->birth_date ? Carbon::parse($animal->birth_date)->diffInDays(now()) : 1;
        $totalKgGained = $animal->daily_weight_gain * $ageInDays;

        return $totalKgGained > 0 ? round($animal->cached_total_cost / $totalKgGained, 2) : 0;
    }
}
