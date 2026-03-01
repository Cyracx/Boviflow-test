<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    /**
     * Obtener todos los datos de analítica en una sola request
     */
    public function getAllAnalytics(): JsonResponse
    {
        try {
            return response()->json([
                'dashboard_stats' => $this->getDashboardStatsData(),
                'species_distribution' => $this->getSpeciesDistributionData(),
                'weight_growth' => $this->getWeightGrowthData(),
                'cost_analysis' => $this->getCostAnalysisData(),
                'monthly_expenses' => $this->getMonthlyExpensesData(),
            ]);
        } catch (\Exception $e) {
            Log::error('Error in getAllAnalytics: ' . $e->getMessage() . ' - ' . $e->getFile() . ':' . $e->getLine());
            return response()->json([
                'dashboard_stats' => [
                    'total_animals' => 0,
                    'active_animals' => 0,
                    'animals_by_status' => [],
                    'animals_by_sex' => [],
                    'total_health_costs' => 0,
                    'total_feed_costs' => 0,
                    'last_month_health_costs' => 0,
                    'last_month_feed_costs' => 0,
                    'avg_daily_weight_gain' => 0,
                ],
                'species_distribution' => [],
                'weight_growth' => [],
                'cost_analysis' => [],
                'monthly_expenses' => [
                    'months' => [],
                    'health_expenses' => [],
                    'feed_expenses' => [],
                ],
            ], 200);
        }
    }

    private function getDashboardStatsData(): array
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

            // Total de animales
            $totalAnimals = Animal::count();
            $activeAnimals = Animal::where('status', 'active')->count();

            return [
                'total_animals' => $totalAnimals,
                'active_animals' => $activeAnimals,
                'animals_by_status' => $animalsByStatus,
                'animals_by_sex' => $animalsBySex,
                'total_health_costs' => $totalHealthCosts,
                'total_feed_costs' => $totalFeedCosts,
                'last_month_health_costs' => $lastMonthHealthCosts,
                'last_month_feed_costs' => $lastMonthFeedCosts,
                'avg_daily_weight_gain' => 0,
            ];
        } catch (\Exception $e) {
            Log::error('Error in getDashboardStatsData: ' . $e->getMessage());
            return [
                'total_animals' => 0,
                'active_animals' => 0,
                'animals_by_status' => [],
                'animals_by_sex' => [],
                'total_health_costs' => 0,
                'total_feed_costs' => 0,
                'last_month_health_costs' => 0,
                'last_month_feed_costs' => 0,
                'avg_daily_weight_gain' => 0,
            ];
        }
    }

    private function getSpeciesDistributionData(): array
    {
        try {
            return Animal::selectRaw('sex as name, count(*) as value')
                ->groupBy('sex')
                ->get()
                ->map(fn($item) => [
                    'name' => $item->name === 'M' ? 'Males' : 'Females',
                    'value' => (int)$item->value,
                ])
                ->toArray();
        } catch (\Exception $e) {
            Log::error('Error in getSpeciesDistributionData: ' . $e->getMessage());
            return [];
        }
    }

    private function getWeightGrowthData(): array
    {
        try {
            return Animal::selectRaw('
                ear_number,
                birth_weight,
                weaning_weight,
                one_year_weight,
                current_weight,
                current_weight_date
            ')
            ->orderBy('ear_number')
            ->take(20)
            ->get()
            ->map(fn($animal) => [
                'animal' => $animal->ear_number,
                'birth' => (float)($animal->birth_weight ?? 0),
                'weaning' => (float)($animal->weaning_weight ?? 0),
                'one_year' => (float)($animal->one_year_weight ?? 0),
                'current' => (float)($animal->current_weight ?? 0),
            ])
            ->toArray();
        } catch (\Exception $e) {
            Log::error('Error in getWeightGrowthData: ' . $e->getMessage());
            return [];
        }
    }

    private function getCostAnalysisData(): array
    {
        try {
            return Animal::selectRaw('
                animals.id,
                animals.ear_number,
                COALESCE(SUM(CASE WHEN health_records.id IS NOT NULL THEN health_records.cost ELSE 0 END), 0) as health_costs,
                COALESCE(SUM(CASE WHEN feed_records.id IS NOT NULL THEN feed_records.cost ELSE 0 END), 0) as feed_costs
            ')
            ->leftJoin('health_records', 'animals.id', '=', 'health_records.animal_id')
            ->leftJoin('feed_records', 'animals.id', '=', 'feed_records.animal_id')
            ->groupBy('animals.id', 'animals.ear_number')
            ->orderByRaw('(COALESCE(SUM(CASE WHEN health_records.id IS NOT NULL THEN health_records.cost ELSE 0 END), 0) + COALESCE(SUM(CASE WHEN feed_records.id IS NOT NULL THEN feed_records.cost ELSE 0 END), 0)) DESC')
            ->limit(15)
            ->get()
            ->map(fn($animal) => [
                'ear_number' => $animal->ear_number,
                'health_costs' => (float)$animal->health_costs,
                'feed_costs' => (float)$animal->feed_costs,
                'total_cost' => (float)($animal->health_costs + $animal->feed_costs),
            ])
            ->toArray();
        } catch (\Exception $e) {
            Log::error('Error in getCostAnalysisData: ' . $e->getMessage());
            return [];
        }
    }

    private function getMonthlyExpensesData(): array
    {
        try {
            // Obtener últimos 12 meses de datos en una sola query
            // Usando TO_CHAR para PostgreSQL (Supabase)
            $healthData = HealthRecord::selectRaw('TO_CHAR(record_date, \'YYYY-MM\') as month, SUM(cost) as total')
                ->where('record_date', '>=', now()->subMonths(12))
                ->groupByRaw('TO_CHAR(record_date, \'YYYY-MM\')')
                ->orderBy('month')
                ->pluck('total', 'month');

            $feedData = FeedRecord::selectRaw('TO_CHAR(record_date, \'YYYY-MM\') as month, SUM(cost) as total')
                ->where('record_date', '>=', now()->subMonths(12))
                ->groupByRaw('TO_CHAR(record_date, \'YYYY-MM\')')
                ->orderBy('month')
                ->pluck('total', 'month');

            // Generar últimos 12 meses
            $months = [];
            $healthExpenses = [];
            $feedExpenses = [];

            for ($i = 11; $i >= 0; $i--) {
                $date = now()->subMonths($i);
                $monthKey = $date->format('Y-m');
                $months[] = $date->format('M Y');
                $healthExpenses[] = (float)($healthData[$monthKey] ?? 0);
                $feedExpenses[] = (float)($feedData[$monthKey] ?? 0);
            }

            return [
                'months' => $months,
                'health_expenses' => $healthExpenses,
                'feed_expenses' => $feedExpenses,
            ];
        } catch (\Exception $e) {
            Log::error('Error in getMonthlyExpensesData: ' . $e->getMessage());
            return [
                'months' => [],
                'health_expenses' => [],
                'feed_expenses' => [],
            ];
        }
    }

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
            $animals = Animal::selectRaw('
                animals.id,
                animals.ear_number,
                COALESCE(SUM(CASE WHEN health_records.id IS NOT NULL THEN health_records.cost ELSE 0 END), 0) as health_costs,
                COALESCE(SUM(CASE WHEN feed_records.id IS NOT NULL THEN feed_records.cost ELSE 0 END), 0) as feed_costs
            ')
            ->leftJoin('health_records', 'animals.id', '=', 'health_records.animal_id')
            ->leftJoin('feed_records', 'animals.id', '=', 'feed_records.animal_id')
            ->groupBy('animals.id', 'animals.ear_number')
            ->orderByRaw('(COALESCE(SUM(CASE WHEN health_records.id IS NOT NULL THEN health_records.cost ELSE 0 END), 0) + COALESCE(SUM(CASE WHEN feed_records.id IS NOT NULL THEN feed_records.cost ELSE 0 END), 0)) DESC')
            ->limit(15)
            ->get()
            ->map(fn($animal) => [
                'ear_number' => $animal->ear_number,
                'health_costs' => (float)$animal->health_costs,
                'feed_costs' => (float)$animal->feed_costs,
                'total_cost' => (float)($animal->health_costs + $animal->feed_costs),
            ]);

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
            // Obtener últimos 12 meses de datos en una sola query
            // Usando TO_CHAR para PostgreSQL (Supabase)
            $healthData = HealthRecord::selectRaw('TO_CHAR(record_date, \'YYYY-MM\') as month, SUM(cost) as total')
                ->where('record_date', '>=', now()->subMonths(12))
                ->groupByRaw('TO_CHAR(record_date, \'YYYY-MM\')')
                ->orderBy('month')
                ->pluck('total', 'month');

            $feedData = FeedRecord::selectRaw('TO_CHAR(record_date, \'YYYY-MM\') as month, SUM(cost) as total')
                ->where('record_date', '>=', now()->subMonths(12))
                ->groupByRaw('TO_CHAR(record_date, \'YYYY-MM\')')
                ->orderBy('month')
                ->pluck('total', 'month');

            // Generar últimos 12 meses
            $months = [];
            $healthExpenses = [];
            $feedExpenses = [];

            for ($i = 11; $i >= 0; $i--) {
                $date = now()->subMonths($i);
                $monthKey = $date->format('Y-m');
                $months[] = $date->format('M Y');
                $healthExpenses[] = (float)($healthData[$monthKey] ?? 0);
                $feedExpenses[] = (float)($feedData[$monthKey] ?? 0);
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
