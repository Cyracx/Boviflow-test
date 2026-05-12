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
     * Obtener todos los datos de analítica en una sola request (cacheado)
     */
    public function getAllAnalytics(): JsonResponse
    {
        try {
            $farmId = session('farm_id');
            $cacheKey = 'analytics.all_data.' . ($farmId ?? 'global');

            // Cache de 5 minutos
            $data = cache()->remember($cacheKey, 300, function () use ($farmId) {
                return [
                    'dashboard_stats' => $this->getDashboardStatsData($farmId),
                    'species_distribution' => $this->getSpeciesDistributionData($farmId),
                    'weight_growth' => $this->getWeightGrowthData($farmId),
                    'weight_evolution' => $this->getWeightEvolutionData($farmId),
                    'cost_analysis' => $this->getCostAnalysisData($farmId),
                    'monthly_expenses' => $this->getMonthlyExpensesData($farmId),
                ];
            });

            return response()->json($data);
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

    private function getDashboardStatsData(?int $farmId = null): array
    {
        try {
            $animalStats = DB::table('animals')
                ->when($farmId, fn($q) => $q->where('farm_id', $farmId))
                ->selectRaw('
                    COUNT(*) as total_animals,
                    SUM(CASE WHEN status = \'active\' THEN 1 ELSE 0 END) as active_animals,
                    SUM(CASE WHEN status = \'active\' THEN 1 ELSE 0 END) as active_count,
                    SUM(CASE WHEN sex = \'M\' THEN 1 ELSE 0 END) as male_count,
                    SUM(CASE WHEN sex = \'F\' THEN 1 ELSE 0 END) as female_count
                ')
                ->first();

            $costStats = DB::table('health_records')
                ->when($farmId, fn($q) => $q->whereIn('animal_id', function ($sub) use ($farmId) {
                    $sub->select('id')->from('animals')->where('farm_id', $farmId);
                }))
                ->selectRaw('
                    SUM(cost) as total_health_costs,
                    SUM(CASE WHEN record_date >= NOW() - INTERVAL \'1 month\' THEN cost ELSE 0 END) as last_month_health
                ')
                ->first();

            $feedStats = DB::table('feed_records')
                ->when($farmId, fn($q) => $q->whereIn('animal_id', function ($sub) use ($farmId) {
                    $sub->select('id')->from('animals')->where('farm_id', $farmId);
                }))
                ->selectRaw('
                    SUM(cost) as total_feed_costs,
                    SUM(CASE WHEN record_date >= NOW() - INTERVAL \'1 month\' THEN cost ELSE 0 END) as last_month_feed
                ')
                ->first();

            $animalsByStatus = [];
            foreach (Animal::when($farmId, fn($q) => $q->where('farm_id', $farmId))->distinct('status')->pluck('status') as $status) {
                $count = DB::table('animals')->when($farmId, fn($q) => $q->where('farm_id', $farmId))->where('status', $status)->count();
                $animalsByStatus[$status] = (int)$count;
            }

            return [
                'total_animals' => (int)($animalStats->total_animals ?? 0),
                'active_animals' => (int)($animalStats->active_animals ?? 0),
                'animals_by_status' => $animalsByStatus,
                'animals_by_sex' => [
                    'M' => (int)($animalStats->male_count ?? 0),
                    'F' => (int)($animalStats->female_count ?? 0),
                ],
                'total_health_costs' => (float)($costStats->total_health_costs ?? 0),
                'total_feed_costs' => (float)($feedStats->total_feed_costs ?? 0),
                'last_month_health_costs' => (float)($costStats->last_month_health ?? 0),
                'last_month_feed_costs' => (float)($feedStats->last_month_feed ?? 0),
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

    private function getSpeciesDistributionData(?int $farmId = null): array
    {
        try {
            return cache()->remember('analytics.species_distribution.' . ($farmId ?? 'global'), 600, function () use ($farmId) {
                return Animal::when($farmId, fn($q) => $q->where('farm_id', $farmId))
                    ->selectRaw('sex as name, count(*) as value')
                    ->groupBy('sex')
                    ->get()
                    ->map(fn($sexDist) => [
                        'name' => $sexDist->name === 'M' ? 'Males' : 'Females',
                        'value' => (int)$sexDist->value,
                    ])
                    ->toArray();
            });
        } catch (\Exception $e) {
            Log::error('Error in getSpeciesDistributionData: ' . $e->getMessage());
            return [];
        }
    }

    private function getWeightGrowthData(?int $farmId = null): array
    {
        try {
            return cache()->remember('analytics.weight_growth.' . ($farmId ?? 'global'), 600, function () use ($farmId) {
                /**
                 * Trackeamiento de pesos en los últimos 30 días
                 * Muestra los 15 animales con pesajes más recientes
                 * Incluye: peso actual, fecha de medición, ganancia diaria estimada
                 */
                $thirtyDaysAgo = now()->subDays(30);

                return Animal::select(
                    'id',
                    'ear_number',
                    'birth_date',
                    'current_weight',
                    'current_weight_date',
                    'birth_weight',
                    'daily_weight_gain'
                )
                    ->when($farmId, fn($q) => $q->where('farm_id', $farmId))
                    ->where('status', 'active')
                    ->where('current_weight_date', '>=', $thirtyDaysAgo)
                    ->orderBy('current_weight_date', 'desc')
                    ->take(15)
                    ->get()
                    ->map(fn($animal) => [
                        'ear_number' => $animal->ear_number,
                        'current_weight' => (float)($animal->current_weight ?? 0),
                        'current_weight_date' => $animal->current_weight_date
                            ? $animal->current_weight_date->format('Y-m-d')
                            : null,
                        'days_since_weigh' => $animal->current_weight_date
                            ? (int)abs(now()->diffInDays($animal->current_weight_date))
                            : null,
                        'daily_weight_gain' => (float)($animal->daily_weight_gain ?? 0),
                        'estimated_monthly_gain' => (float)(($animal->daily_weight_gain ?? 0) * 30),
                        'birth_date' => $animal->birth_date
                            ? $animal->birth_date->format('Y-m-d')
                            : null,
                        'age_days' => $animal->birth_date
                            ? (int)abs(now()->diffInDays($animal->birth_date))
                            : null,
                    ])
                    ->toArray();
            });
        } catch (\Exception $e) {
            Log::error('Error in getWeightGrowthData: ' . $e->getMessage());
            return [];
        }
    }

    private function getWeightEvolutionData(?int $farmId = null): array
    {
        try {
            return cache()->remember('analytics.weight_evolution.' . ($farmId ?? 'global'), 600, function () use ($farmId) {
                /**
                 * Agregación de pesos por etapa de crecimiento
                 * Retorna array con pesos en cada etapa para que el componente
                 * WeightGrowthChart calcule promedios
                 */
                return Animal::when($farmId, fn($q) => $q->where('farm_id', $farmId))
                    ->where('status', 'active')
                    ->select(
                        'birth_weight',
                        'weaning_weight',
                        'one_year_weight',
                        'current_weight'
                    )
                    ->get()
                    ->map(fn($animal) => [
                        'birth' => (float)($animal->birth_weight ?? 0),
                        'weaning' => (float)($animal->weaning_weight ?? 0),
                        'one_year' => (float)($animal->one_year_weight ?? 0),
                        'current' => (float)($animal->current_weight ?? 0),
                    ])
                    ->toArray();
            });
        } catch (\Exception $e) {
            Log::error('Error in getWeightEvolutionData: ' . $e->getMessage());
            return [];
        }
    }

    private function getCostAnalysisData(?int $farmId = null): array
    {
        try {
            return cache()->remember('analytics.cost_analysis.' . ($farmId ?? 'global'), 600, function () use ($farmId) {
                return Animal::selectRaw('
                    animals.id,
                    animals.ear_number,
                    COALESCE(SUM(CASE WHEN health_records.id IS NOT NULL THEN health_records.cost ELSE 0 END), 0) as health_costs,
                    COALESCE(SUM(CASE WHEN feed_records.id IS NOT NULL THEN feed_records.cost ELSE 0 END), 0) as feed_costs
                ')
                    ->when($farmId, fn($q) => $q->where('animals.farm_id', $farmId))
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
            });
        } catch (\Exception $e) {
            Log::error('Error in getCostAnalysisData: ' . $e->getMessage());
            return [];
        }
    }

    private function getMonthlyExpensesData(?int $farmId = null): array
    {
        try {
            return cache()->remember('analytics.monthly_expenses.' . ($farmId ?? 'global'), 3600, function () use ($farmId) {
                // Últimos 12 meses de datos en una sola query
                // Usando date_trunc para PostgreSQL
                $healthData = HealthRecord::selectRaw("DATE_TRUNC('month', record_date)::date as month, SUM(cost) as total")
                    ->when($farmId, fn($q) => $q->whereIn('animal_id', function ($sub) use ($farmId) {
                        $sub->select('id')->from('animals')->where('farm_id', $farmId);
                    }))
                    ->where('record_date', '>=', now()->subMonths(12))
                    ->groupByRaw("DATE_TRUNC('month', record_date)")
                    ->orderBy('month')
                    ->pluck('total', 'month');

                $feedData = FeedRecord::selectRaw("DATE_TRUNC('month', record_date)::date as month, SUM(cost) as total")
                    ->when($farmId, fn($q) => $q->whereIn('animal_id', function ($sub) use ($farmId) {
                        $sub->select('id')->from('animals')->where('farm_id', $farmId);
                    }))
                    ->where('record_date', '>=', now()->subMonths(12))
                    ->groupByRaw("DATE_TRUNC('month', record_date)")
                    ->orderBy('month')
                    ->pluck('total', 'month');

                // Generar últimos 12 meses
                $months = [];
                $healthExpenses = [];
                $feedExpenses = [];

                for ($i = 11; $i >= 0; $i--) {
                    $date = now()->subMonths($i);
                    $monthKey = $date->format('Y-m-01'); // Primero del mes
                    $months[] = $date->format('M y');
                    $healthExpenses[] = (float)($healthData[$monthKey] ?? 0);
                    $feedExpenses[] = (float)($feedData[$monthKey] ?? 0);
                }

                return [
                    'months' => $months,
                    'health_expenses' => $healthExpenses,
                    'feed_expenses' => $feedExpenses,
                ];
            });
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
            $data = $this->getDashboardStatsData();
            return response()->json($data);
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
            $data = $this->getWeightGrowthData();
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
            $data = $this->getSpeciesDistributionData();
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
            $data = $this->getCostAnalysisData();
            return response()->json($data);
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
            $data = $this->getMonthlyExpensesData();
            return response()->json($data);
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
                ->where(function ($q) use ($threeMonthsAgo) {
                    $q->doesntHave('healthRecords')
                        ->orWhereDoesntHave('healthRecords', function ($query) use ($threeMonthsAgo) {
                            $query->where('record_date', '>=', $threeMonthsAgo);
                        });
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
