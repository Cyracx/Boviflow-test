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
            // Validar que el animal exista
            if (!$animal || !$animal->id) {
                Log::warning('Animal not found for PDF generation');
                return response()->json(['error' => 'Animal no encontrado'], 404);
            }

            // Cargar relaciones con manejo de errores
            try {
                $animal->load([
                    'healthRecords' => fn($query) => $query->orderBy('record_date', 'desc'),
                    'feedRecords' => fn($query) => $query->orderBy('record_date', 'desc')
                ]);
            } catch (\Exception $e) {
                Log::error('Error loading animal relations: ' . $e->getMessage());
                // Continuar sin relaciones
                $animal->healthRecords = collect();
                $animal->feedRecords = collect();
            }

            // Calcular costos con validación
            $totalHealthCost = $animal->healthRecords ? $animal->healthRecords->sum('cost') : 0;
            $totalFeedCost = $animal->feedRecords ? $animal->feedRecords->sum('cost') : 0;
            $totalCost = $totalHealthCost + $totalFeedCost;

            // Validar pesos
            $weightHistory = [
                'birth' => $animal->birth_weight ?? 0,
                'weaning' => $animal->weaning_weight ?? 0,
                'one_year' => $animal->one_year_weight ?? 0,
                'current' => $animal->current_weight ?? 0,
            ];

            $html = view('pdfs.animal_chart', [
                'animal' => $animal,
                'totalHealthCost' => $totalHealthCost,
                'totalFeedCost' => $totalFeedCost,
                'totalCost' => $totalCost,
                'weightHistory' => $weightHistory,
            ])->render();

            // Validar que HTML se generó correctamente
            if (empty($html)) {
                throw new \Exception('HTML generation failed');
            }

            $pdf = Pdf::loadHTML($html)
                ->setPaper('A4', 'portrait')
                ->setOption('margin-top', 10)
                ->setOption('margin-bottom', 10)
                ->setOption('margin-left', 10)
                ->setOption('margin-right', 10)
                ->setOption('isRemoteEnabled', false)
                ->setOption('logOutputFile', storage_path('logs/pdf.log'))
                ->setOption('dpi', 96)
                ->setOption('defaultFont', 'Helvetica');

            $filename = 'animal_' . str_replace(['/', '\\', ' '], '_', $animal->ear_number) . '.pdf';
            $output = $pdf->output();

            // Validar que se generó el PDF
            if (empty($output)) {
                throw new \Exception('PDF output is empty');
            }

            return response($output, 200)
                ->header('Content-Type', 'application/pdf')
                ->header('Content-Disposition', 'attachment; filename="' . $filename . '"')
                ->header('Content-Length', strlen($output))
                ->header('Cache-Control', 'no-cache, must-revalidate');
        } catch (\Exception $e) {
            Log::error('PDF Error animalChart: ' . $e->getMessage() . ' - Trace: ' . $e->getTraceAsString(), [
                'animal_id' => $animal->id ?? 'unknown'
            ]);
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
            $startDate = match ($period) {
                'week' => Carbon::now()->subWeek(),
                'month' => Carbon::now()->subMonth(),
                'quarter' => Carbon::now()->subQuarter(),
                'year' => Carbon::now()->subYear(),
                default => Carbon::now()->subMonth(),
            };

            // Agrupar costos por animal con manejo de errores
            try {
                $feedRecords = FeedRecord::with('animal')
                    ->whereHas('animal')
                    ->where('record_date', '>=', $startDate)
                    ->orderBy('record_date', 'desc')
                    ->get();
            } catch (\Exception $e) {
                Log::error('Error loading feed records: ' . $e->getMessage());
                $feedRecords = collect();
            }

            // Calcular totales por animal
            $costsByAnimal = $feedRecords->isNotEmpty()
                ? $feedRecords->groupBy('animal_id')->map(function ($records) {
                    return [
                        'animal' => $records->first()->animal,
                        'total_quantity' => $records->sum('quantity_kg') ?? 0,
                        'total_cost' => $records->sum('cost') ?? 0,
                        'records_count' => $records->count(),
                        'average_cost_per_kg' => max($records->sum('quantity_kg'), 1) > 0
                            ? ($records->sum('cost') / max($records->sum('quantity_kg'), 1))
                            : 0,
                    ];
                })->sortByDesc('total_cost')
                : collect();

            $totalCost = $feedRecords->sum('cost') ?? 0;
            $totalQuantity = $feedRecords->sum('quantity_kg') ?? 0;

            $html = view('pdfs.feed_costs_report', [
                'costsByAnimal' => $costsByAnimal,
                'totalCost' => $totalCost,
                'totalQuantity' => $totalQuantity,
                'period' => $period,
                'startDate' => $startDate,
                'endDate' => now(),
            ])->render();

            if (empty($html)) {
                throw new \Exception('HTML generation failed for feed costs report');
            }

            $pdf = Pdf::loadHTML($html)
                ->setPaper('A4', 'landscape')
                ->setOption('margin-top', 10)
                ->setOption('margin-bottom', 10)
                ->setOption('margin-left', 10)
                ->setOption('margin-right', 10)
                ->setOption('isRemoteEnabled', false)
                ->setOption('dpi', 96)
                ->setOption('defaultFont', 'Helvetica');

            $filename = 'food_costs_report_' . $period . '.pdf';
            $output = $pdf->output();

            if (empty($output)) {
                throw new \Exception('PDF output is empty for feed costs report');
            }

            return response($output, 200)
                ->header('Content-Type', 'application/pdf')
                ->header('Content-Disposition', 'attachment; filename="' . $filename . '"')
                ->header('Content-Length', strlen($output))
                ->header('Cache-Control', 'no-cache, must-revalidate');
        } catch (\Exception $e) {
            Log::error('PDF Error feedCostsReport: ' . $e->getMessage() . ' - Trace: ' . $e->getTraceAsString(), [
                'period' => $period
            ]);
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
            try {
                $pendingVaccines = HealthRecord::with('animal')
                    ->whereHas('animal')
                    ->whereIn('type', ['vaccine', 'vaccination'])
                    ->whereNotNull('next_dose_date')
                    ->where('next_dose_date', '>=', $now)
                    ->where('next_dose_date', '<=', $threeMonthsLater)
                    ->orderBy('next_dose_date', 'asc')
                    ->get();
            } catch (\Exception $e) {
                Log::error('Error loading pending vaccines: ' . $e->getMessage());
                $pendingVaccines = collect();
            }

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

            if (empty($html)) {
                throw new \Exception('HTML generation failed for health inventory');
            }

            $pdf = Pdf::loadHTML($html)
                ->setPaper('A4', 'landscape')
                ->setOption('margin-top', 10)
                ->setOption('margin-bottom', 10)
                ->setOption('margin-left', 10)
                ->setOption('margin-right', 10)
                ->setOption('isRemoteEnabled', false)
                ->setOption('dpi', 96)
                ->setOption('defaultFont', 'Helvetica');

            $filename = 'health_inventory_' . $now->format('Y-m-d') . '.pdf';
            $output = $pdf->output();

            if (empty($output)) {
                throw new \Exception('PDF output is empty for health inventory');
            }

            return response($output, 200)
                ->header('Content-Type', 'application/pdf')
                ->header('Content-Disposition', 'attachment; filename="' . $filename . '"')
                ->header('Content-Length', strlen($output))
                ->header('Cache-Control', 'no-cache, must-revalidate');
        } catch (\Exception $e) {
            Log::error('PDF Error healthInventory: ' . $e->getMessage() . ' - Trace: ' . $e->getTraceAsString());
            return response()->json(['error' => 'PDF generation failed: ' . $e->getMessage()], 500);
        }
    }
}
