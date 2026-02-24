<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use Illuminate\Http\JsonResponse;

class AnalyticsController extends Controller
{
    /**
     * Obtener estadísticas del dashboard
     */
    public function getDashboardStats(): JsonResponse
    {
        try {
            // Total de animales por estado
            $animalsByStatus = Animal::selectRaw('status, count(*) as count')
                ->groupBy('status')
                ->get()
                ->keyBy('status')
                ->map(fn($item) => (int)$item->count);

            // Distribución por sexo
            $animalsBySex = Animal::selectRaw('sex, count(*) as count')
                ->groupBy('sex')
                ->get()
                ->keyBy('sex')
                ->map(fn($item) => (int)$item->count);

            // Total de gastos
            $totalHealthCosts = (float)(HealthRecord::sum('cost') ?? 0);
            $totalFeedCosts = (float)(FeedRecord::sum('cost') ?? 0);

            // Gastos en el último mes
            $lastMonthHealthCosts = (float)(HealthRecord::where('record_date', '>=', now()->subMonth())->sum('cost') ?? 0);
            $lastMonthFeedCosts = (float)(FeedRecord::where('record_date', '>=', now()->subMonth())->sum('cost') ?? 0);

            // Ganancias de peso promedio
            $avgDailyWeightGain = (float)(Animal::whereNotNull('daily_weight_gain')->avg('daily_weight_gain') ?? 0);

            // Total de animales
            $totalAnimals = Animal::count();
            $activeAnimals = Animal::where('status', 'active')->count();

            return response()->json([
                'total_animals' => $totalAnimals,
                'active_animals' => $activeAnimals,
                'animals_by_status' => $animalsByStatus,
                'animals_by_sex' => $animalsBySex,
                'total_health_costs' => $totalHealthCosts,
                'total_feed_costs' => $totalFeedCosts,
                'last_month_health_costs' => $lastMonthHealthCosts,
                'last_month_feed_costs' => $lastMonthFeedCosts,
                'avg_daily_weight_gain' => $avgDailyWeightGain,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Error fetching dashboard stats',
                'message' => $e->getMessage(),
                'total_animals' => 0,
                'active_animals' => 0,
                'animals_by_status' => [],
                'animals_by_sex' => [],
                'total_health_costs' => 0,
                'total_feed_costs' => 0,
                'last_month_health_costs' => 0,
                'last_month_feed_costs' => 0,
                'avg_daily_weight_gain' => 0,
            ], 200);
        }
    }

    /**
     * Obtener data para gráfico de crecimiento de peso
     */
    public function getWeightGrowth(): JsonResponse
    {
        try {
            $data = Animal::selectRaw('
                ear_number,
                birth_weight,
                weaning_weight,
                one_year_weight,
                current_weight,
                current_weight_date
            ')
            ->orderBy('ear_number')
            ->take(20) // Limitar a los primeros 20 para no sobrecargar el gráfico
            ->get()
            ->map(fn($animal) => [
                'animal' => $animal->ear_number,
                'birth' => (float)($animal->birth_weight ?? 0),
                'weaning' => (float)($animal->weaning_weight ?? 0),
                'one_year' => (float)($animal->one_year_weight ?? 0),
                'current' => (float)($animal->current_weight ?? 0),
            ]);

            return response()->json($data);
        } catch (\Exception $e) {
            return response()->json([], 200);
        }
    }

    /**
     * Obtener datos de distribución por especie/raza
     */
    public function getSpeciesDistribution(): JsonResponse
    {
        try {
            // Note: You could add a 'breed' field to the Animal model if needed
            // For now, using sex as an example of distribution
            $data = Animal::selectRaw('sex as name, count(*) as value')
                ->groupBy('sex')
                ->get()
                ->map(fn($item) => [
                    'name' => $item->name === 'M' ? 'Males' : 'Females',
                    'value' => (int)$item->value,
                ]);

            return response()->json($data);
        } catch (\Exception $e) {
            return response()->json([], 200);
        }
    }

    /**
     * Obtener análisis de costos por animal
     */
    public function getCostAnalysis(): JsonResponse
    {
        try {
            $animals = Animal::with(['healthRecords', 'feedRecords'])
                ->withSum('healthRecords', 'cost')
                ->withSum('feedRecords', 'cost')
                ->get()
                ->map(fn($animal) => [
                    'ear_number' => $animal->ear_number,
                    'health_costs' => (float)($animal->health_records_sum_cost ?? 0),
                    'feed_costs' => (float)($animal->feed_records_sum_cost ?? 0),
                    'total_cost' => (float)(($animal->health_records_sum_cost ?? 0) + ($animal->feed_records_sum_cost ?? 0)),
                ])
                ->sortByDesc('total_cost')
                ->take(15)
                ->values()
                ->all();

            return response()->json($animals);
        } catch (\Exception $e) {
            return response()->json([], 200);
        }
    }

    /**
     * Obtener gastos mensuales (últimos 12 meses)
     */
    public function getMonthlyExpenses(): JsonResponse
    {
        try {
            $months = [];
            $healthExpenses = [];
            $feedExpenses = [];

            for ($i = 11; $i >= 0; $i--) {
                $date = now()->subMonths($i);
                $monthKey = $date->format('Y-m');

                $health = (float)(HealthRecord::whereYear('record_date', $date->year)
                    ->whereMonth('record_date', $date->month)
                    ->sum('cost') ?? 0);

                $feed = (float)(FeedRecord::whereYear('record_date', $date->year)
                    ->whereMonth('record_date', $date->month)
                    ->sum('cost') ?? 0);

                $months[] = $date->format('M Y');
                $healthExpenses[] = $health;
                $feedExpenses[] = $feed;
            }

            return response()->json([
                'months' => $months,
                'health_expenses' => $healthExpenses,
                'feed_expenses' => $feedExpenses,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'months' => [],
                'health_expenses' => [],
                'feed_expenses' => [],
            ], 200);
        }
    }

    /**
     * Obtener alertas de salud
     */
    public function getHealthAlerts(): JsonResponse
    {
        try {
            // Animales sin chequeo en más de 3 meses
            $threeMonthsAgo = now()->subMonths(3);
            $animalsWithoutCheckup = Animal::where('status', 'active')
                ->doesntHave('healthRecords')
                ->orWhereDoesntHave('healthRecords', function ($query) use ($threeMonthsAgo) {
                    $query->where('record_date', '>=', $threeMonthsAgo);
                })
                ->select('id', 'ear_number', 'sex', 'status')
                ->get();

            // Próximos partos (próximos 30 días)
            $upcomingBirths = Animal::whereNotNull('calving_date')
                ->where('calving_date', '>=', now())
                ->where('calving_date', '<=', now()->addDays(30))
                ->orderBy('calving_date')
                ->select('id', 'ear_number', 'sex', 'calving_date')
                ->get();

            return response()->json([
                'animals_without_checkup' => $animalsWithoutCheckup,
                'upcoming_births' => $upcomingBirths,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'animals_without_checkup' => [],
                'upcoming_births' => [],
            ], 200);
        }
    }
}
