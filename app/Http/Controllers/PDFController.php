<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class PDFController extends Controller
{
    /**
     * Generar Ficha Individual del Animal
     * Contiene historia médica y alimentación
     */
    public function animalChart(Animal $animal)
    {
        try {
            $animal->load([
                'healthRecords' => fn($query) => $query->orderBy('record_date', 'desc'),
                'feedRecords' => fn($query) => $query->orderBy('record_date', 'desc')
            ]);

            $totalHealthCost = $animal->healthRecords->sum('cost');
            $totalFeedCost = $animal->feedRecords->sum('cost');
            $totalCost = $totalHealthCost + $totalFeedCost;

            $weightHistory = [
                'birth' => $animal->birth_weight,
                'weaning' => $animal->weaning_weight,
                'one_year' => $animal->one_year_weight,
                'current' => $animal->current_weight,
            ];

            $html = view('pdfs.animal_chart', [
                'animal' => $animal,
                'totalHealthCost' => $totalHealthCost,
                'totalFeedCost' => $totalFeedCost,
                'totalCost' => $totalCost,
                'weightHistory' => $weightHistory,
            ])->render();

            $pdf = Pdf::loadHTML($html)
                ->setPaper('A4', 'portrait')
                ->setOption('margin-top', 10)
                ->setOption('margin-bottom', 10)
                ->setOption('margin-left', 10)
                ->setOption('margin-right', 10)
                ->setOption('isRemoteEnabled', true);
            
            $filename = 'animal_' . $animal->ear_number . '.pdf';
            $output = $pdf->output();
            
            return response($output, 200)
                ->header('Content-Type', 'application/pdf')
                ->header('Content-Disposition', 'attachment; filename="' . $filename . '"')
                ->header('Content-Length', strlen($output));
        } catch (\Exception $e) {
            Log::error('PDF Error animalChart: ' . $e->getMessage() . ' - Trace: ' . $e->getTraceAsString());
            return response()->json(['error' => 'PDF generation failed: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Reporte de Costos de Insumos
     * Suma gastos en alimento por corral/animal en el último mes
     */
    public function feedCostsReport($period = 'month')
    {
        try {
            // Determinar rango de fechas
            $startDate = match($period) {
                'week' => Carbon::now()->subWeek(),
                'month' => Carbon::now()->subMonth(),
                'quarter' => Carbon::now()->subQuarter(),
                'year' => Carbon::now()->subYear(),
                default => Carbon::now()->subMonth(),
            };

            // Agrupar costos por animal
            $feedRecords = FeedRecord::with('animal')
                ->where('record_date', '>=', $startDate)
                ->orderBy('record_date', 'desc')
                ->get();

            // Calcular totales por animal
            $costsByAnimal = $feedRecords->groupBy('animal_id')->map(function ($records) {
                return [
                    'animal' => $records->first()->animal,
                    'total_quantity' => $records->sum('quantity_kg'),
                    'total_cost' => $records->sum('cost'),
                    'records_count' => $records->count(),
                    'average_cost_per_kg' => $records->sum('cost') / max($records->sum('quantity_kg'), 1),
                ];
            })->sortByDesc('total_cost');

            $totalCost = $feedRecords->sum('cost');
            $totalQuantity = $feedRecords->sum('quantity_kg');

            $html = view('pdfs.feed_costs_report', [
                'costsByAnimal' => $costsByAnimal,
                'totalCost' => $totalCost,
                'totalQuantity' => $totalQuantity,
                'period' => $period,
                'startDate' => $startDate,
                'endDate' => now(),
            ])->render();

            $pdf = Pdf::loadHTML($html)
                ->setPaper('A4', 'landscape')
                ->setOption('margin-top', 10)
                ->setOption('margin-bottom', 10)
                ->setOption('margin-left', 10)
                ->setOption('margin-right', 10)
                ->setOption('isRemoteEnabled', true);
            
            $filename = 'food_costs_report_' . $period . '.pdf';
            $output = $pdf->output();
            
            return response($output, 200)
                ->header('Content-Type', 'application/pdf')
                ->header('Content-Disposition', 'attachment; filename="' . $filename . '"')
                ->header('Content-Length', strlen($output));
        } catch (\Exception $e) {
            Log::error('PDF Error feedCostsReport: ' . $e->getMessage() . ' - Trace: ' . $e->getTraceAsString());
            return response()->json(['error' => 'PDF generation failed: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Health Inventory
     * Upcoming vaccine boosters pending based on medical records
     */
    public function healthInventory()
    {
        try {
            $now = Carbon::now();
            $threeMonthsLater = $now->clone()->addMonths(3);
            
            // Get all health records with next dose date - filter for not null and in date range
            // Support both 'vaccine' and 'vaccination' types for backwards compatibility
            $pendingVaccines = HealthRecord::with('animal')
                ->whereIn('type', ['vaccine', 'vaccination'])
                ->whereNotNull('next_dose_date')
                ->where('next_dose_date', '>=', $now)
                ->where('next_dose_date', '<=', $threeMonthsLater)
                ->orderBy('next_dose_date', 'asc')
                ->get();

            // Agrupar por tipo de medicamento (si hay registros)
            $groupedByMedication = $pendingVaccines->isNotEmpty() 
                ? $pendingVaccines->groupBy('medication_name')->map(function ($records) {
                    return [
                        'count' => $records->count(),
                        'records' => $records,
                        'earliest_date' => $records->min('next_dose_date'),
                        'latest_date' => $records->max('next_dose_date'),
                    ];
                })
                : collect([]);

            // Alertas críticas (próximos 7 días)
            $urgentVaccines = $pendingVaccines->filter(function ($record) use ($now) {
                return $record->next_dose_date && $record->next_dose_date <= $now->clone()->addDays(7);
            });

            $html = view('pdfs.health_inventory', [
                'pendingVaccines' => $pendingVaccines,
                'groupedByMedication' => $groupedByMedication,
                'urgentVaccines' => $urgentVaccines,
                'generatedAt' => $now,
            ])->render();

            $pdf = Pdf::loadHTML($html)
                ->setPaper('A4', 'landscape')
                ->setOption('margin-top', 10)
                ->setOption('margin-bottom', 10)
                ->setOption('margin-left', 10)
                ->setOption('margin-right', 10)
                ->setOption('isRemoteEnabled', true);
            
            $filename = 'health_inventory_' . $now->format('Y-m-d') . '.pdf';
            $output = $pdf->output();
            
            return response($output, 200)
                ->header('Content-Type', 'application/pdf')
                ->header('Content-Disposition', 'attachment; filename="' . $filename . '"')
                ->header('Content-Length', strlen($output));
        } catch (\Exception $e) {
            Log::error('PDF Error healthInventory: ' . $e->getMessage() . ' - Trace: ' . $e->getTraceAsString());
            return response()->json(['error' => 'PDF generation failed: ' . $e->getMessage()], 500);
        }
    }
}
