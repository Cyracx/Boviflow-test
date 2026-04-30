<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Exports\AnimalsExport;
use App\Imports\AnimalsImport;
use App\Http\Requests\StoreAnimalRequest;
use App\Http\Requests\UpdateAnimalRequest;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AnimalController extends Controller
{
    public function index()
    {
        // Optimizado: Solo cargar campos específicos + cachés, no accessors caros
        $animals = Animal::query()
            ->select([
                'id',
                'ear_number',
                'sex',
                'breed',
                'birth_date',
                'birth_weight',
                'weaning_weight',
                'weaning_age_days',
                'one_year_weight',
                'current_weight',
                'current_weight_date',
                'status',
                'purpose',
                'mating_date',
                'insemination_date',
                'calving_date',
                'current_corral_id',
                'cached_health_score',
                'cached_total_cost'
            ])
            ->with('currentCorral')
            ->get()
            ->map(function ($animal) {
                return [
                    'id' => $animal->id,
                    'ear_number' => $animal->ear_number,
                    'sex' => $animal->sex,
                    'breed' => $animal->breed,
                    'purpose' => $animal->purpose,
                    'birth_date' => $animal->birth_date?->format('Y-m-d'),
                    'birth_weight' => $animal->birth_weight,
                    'birth_weight_formatted' => $animal->birth_weight_formatted,
                    'weaning_weight' => $animal->weaning_weight,
                    'weaning_weight_formatted' => $animal->weaning_weight_formatted,
                    'weaning_age_days' => $animal->weaning_age_days,
                    'weaning_age_days_formatted' => $animal->weaning_age_days_formatted,
                    'one_year_weight' => $animal->one_year_weight,
                    'one_year_weight_formatted' => $animal->one_year_weight_formatted,
                    'current_weight' => $animal->current_weight,
                    'current_weight_formatted' => $animal->current_weight_formatted,
                    'daily_weight_gain' => $animal->daily_weight_gain,
                    'daily_weight_gain_formatted' => $animal->daily_weight_gain_formatted,
                    'status' => $animal->status,
                    'cached_total_cost' => $animal->cached_total_cost,
                    'total_cost_formatted' => number_format($animal->cached_total_cost, 2) . ' ' . config('app.currency', 'USD'),
                    'cost_per_kg_formatted' => $animal->cost_per_kg_formatted,
                    'cached_health_score' => $animal->cached_health_score,
                    'formatted_age' => $animal->formatted_age,
                    'is_pregnant' => $animal->is_pregnant,
                    'gestation_days' => $animal->gestation_days,
                    'gestation_days_formatted' => $animal->gestation_days_formatted,
                    'reproductive_score' => $animal->reproductive_score,
                    'last_calving_interval' => $animal->last_calving_interval,
                    'last_calving_interval_formatted' => $animal->last_calving_interval_formatted,
                    // Información de Corral
                    'current_corral_id' => $animal->current_corral_id,
                    'current_corral' => $animal->currentCorral ? [
                        'id' => $animal->currentCorral->id,
                        'name' => $animal->currentCorral->name,
                        'type' => $animal->currentCorral->type,
                        'location' => $animal->currentCorral->location,
                    ] : null,
                ];
            });

        // Format as paginated response for frontend compatibility
        return Inertia::render('animals/index', [
            'animals' => [
                'data' => $animals,
                'meta' => [
                    'current_page' => 1,
                    'from' => 1,
                    'last_page' => 1,
                    'per_page' => $animals->count(),
                    'to' => $animals->count(),
                    'total' => $animals->count(),
                    'path' => 'animals'
                ],
                'links' => []
            ]
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('animals/create');
    }

    public function store(StoreAnimalRequest $request): RedirectResponse
    {
        Animal::create($request->validated());

        return redirect()->route('animals.index')->with('success', 'Animal created successfully.');
    }

    public function update(UpdateAnimalRequest $request, Animal $animal): RedirectResponse
    {
        $animal->update($request->validated());

        return redirect()->route('animals.index')->with('success', 'Animal updated successfully.');
    }

    public function show(Animal $animal): Response
    {
        $animal->load([
            'currentCorral',
            'healthRecords' => fn($query) => $query->orderBy('record_date', 'desc'),
            'feedRecords' => fn($query) => $query->orderBy('record_date', 'desc'),
            'reproductiveRecords' => fn($query) => $query->orderBy('created_at', 'desc')
        ]);

        return Inertia::render('animals/show', [
            'animal' => $animal
        ]);
    }

    /**
     * Exportar tabla de animales a Excel
     */
    public function export()
    {
        try {
            $export = new AnimalsExport();
            $data = $export->export();

            $headers = [
                'Ear Number',
                'Sex',
                'Birth Date',
                'Birth Weight',
                'Weaning Weight',
                'One Year Weight',
                'Current Weight',
                'Current Weight Date',
                'Status',
                'Mating Date',
                'Insemination Date',
                'Calving Date',
                'Health Records',
                'Health Cost',
                'Feed Records',
                'Feed Cost',
                'Total Cost',
                'Created Date',
            ];

            $output = fopen('php://memory', 'r+');

            fprintf($output, chr(0xEF) . chr(0xBB) . chr(0xBF));

            fputcsv($output, $headers, ',', '"');

            foreach ($data as $row) {
                fputcsv($output, $row, ',', '"');
            }

            rewind($output);
            $csv = stream_get_contents($output);
            fclose($output);

            $filename = 'animals_' . now()->format('Y-m-d_H-i-s') . '.csv';

            return response($csv, 200, [
                'Content-Type' => 'text/csv; charset=utf-8',
                'Content-Disposition' => 'attachment; filename=' . $filename,
                'Cache-Control' => 'no-cache, no-store, must-revalidate',
                'Pragma' => 'no-cache',
                'Expires' => '0',
            ]);
        } catch (\Exception $e) {
            Log::error('Excel Export Error: ' . $e->getMessage() . ' - Trace: ' . $e->getTraceAsString());
            return response()->json(['error' => 'Export failed: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Import animals from Excel or CSV file
     */
    public function import(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'file' => 'required|file|mimes:csv,xlsx,xls|max:10240',
            ]);

            $file = $request->file('file');

            if (!$file->isValid()) {
                return response()->json([
                    'success' => false,
                    'message' => 'File upload failed',
                ], 400);
            }

            $importer = new AnimalsImport();
            $result = $importer->import($file);

            return response()->json($result, $result['success'] ? 200 : 422);
        } catch (\Exception $e) {
            Log::error('Import Error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Download a template for importing animals
     */
    public function importTemplate(): SymfonyResponse
    {
        try {
            $headers = [
                __('animals.ear_number'),
                __('animals.sex'),
                __('animals.birth_date'),
                'Birth Weight',
                'Weaning Weight',
                __('animals.one_yr_wt'),
                __('animals.current'),
                'Current Weight Date',
                __('animals.status'),
                __('animals.mating'),
                __('animals.insemination'),
                __('animals.calving'),
                __('animals.arete'),
                __('common.notes'),
            ];

            $sampleData = [
                ['001', 'M', '15/01/2023', '35.5', '50.2', '120.0', '250.5', '15/02/2025', 'active', '', '', '', '', 'Datos de muestra 1'],
                ['002', 'F', '20/01/2023', '34.2', '48.5', '115.0', '240.0', '15/02/2025', 'active', '10/12/2024', '12/12/2024', '', '', 'Datos de muestra 2'],
                ['003', 'M', '25/01/2023', '36.1', '52.0', '125.0', '260.0', '15/02/2025', 'sold', '', '', '', '', 'Datos de muestra 3'],
            ];

            $output = fopen('php://memory', 'r+');

            fprintf($output, chr(0xEF) . chr(0xBB) . chr(0xBF));

            fputcsv($output, $headers, ',', '"');

            foreach ($sampleData as $row) {
                fputcsv($output, $row, ',', '"');
            }

            rewind($output);
            $csv = stream_get_contents($output);
            fclose($output);

            $filename = 'animals_import_template_' . now()->format('Y-m-d') . '.csv';

            return response($csv, 200, [
                'Content-Type' => 'text/csv; charset=utf-8',
                'Content-Disposition' => 'attachment; filename=' . $filename,
                'Cache-Control' => 'no-cache, no-store, must-revalidate',
                'Pragma' => 'no-cache',
                'Expires' => '0',
            ]);
        } catch (\Exception $e) {
            Log::error('Template Export Error: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to generate template'], 500);
        }
    }

    /**
     * NIVEL 1.2: Obtener ranking de rentabilidad del hato
     * Ordena animales por costo/kg ganado
     */
    public function profitabilityRanking(): JsonResponse
    {
        try {
            $ranking = Animal::profitabilityRanking();

            return response()->json([
                'success' => true,
                'data' => $ranking,
                'count' => count($ranking),
            ]);
        } catch (\Exception $e) {
            Log::error('Profitability Ranking Error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Failed to calculate profitability ranking',
            ], 500);
        }
    }

    /**
     * NIVEL 1.3: Obtener progreso de gestación de un animal
     */
    public function gestationProgress(Animal $animal): JsonResponse
    {
        try {
            $progress = $animal->gestationProgress();

            return response()->json([
                'success' => true,
                'data' => $progress,
            ]);
        } catch (\Exception $e) {
            Log::error('Gestation Progress Error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Failed to calculate gestation progress',
            ], 500);
        }
    }

    /**
     * NIVEL 1.3: Generar QR code para un animal
     * Retorna imagen PNG del QR
     */
    public function qrCode(Animal $animal): SymfonyResponse
    {
        try {
            $url = $animal->getQrUrl();

            $qrCode = new QrCode($url);

            $writer = new PngWriter();
            $result = $writer->write($qrCode);

            return response($result->getString(), 200)
                ->header('Content-Type', 'image/png')
                ->header('Content-Disposition', 'inline; filename="qr-' . $animal->ear_number . '.png"');
        } catch (\Exception $e) {
            Log::error('QR Code Generation Error: ' . $e->getMessage() . ' | ' . $e->getTraceAsString());
            abort(500, 'QR Code generation failed: ' . $e->getMessage());
        }
    }

    /**
     * NIVEL 1.3: Descargar JSON de QR URLs para todos los animales
     * Útil para la UI frontend o impresoras
     */
    public function qrDownloadJson(): JsonResponse
    {
        try {
            $animals = Animal::where('status', 'active')
                ->get(['id', 'ear_number'])
                ->map(fn($animal) => [
                    'id' => $animal->id,
                    'ear_number' => $animal->ear_number,
                    'qr_code_url' => route('api.animals.qr-code', $animal->id),
                    'animal_url' => $animal->getQrUrl(),
                ])
                ->values();

            return response()->json([
                'success' => true,
                'data' => $animals,
                'count' => count($animals),
            ]);
        } catch (\Exception $e) {
            Log::error('QR JSON Download Error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'error' => 'Failed to generate QR data',
            ], 500);
        }
    }

    /**
     * Update reproductive dates for an animal (for reproductive control)
     */
    public function updateReproductiveDates(Request $request, Animal $animal): RedirectResponse
    {
        $request->validate([
            'mating_date' => ['nullable', 'date', 'before_or_equal:today'],
            'insemination_date' => ['nullable', 'date', 'before_or_equal:today'],
            'calving_date' => ['nullable', 'date'],
        ]);

        $animal->update($request->only(['mating_date', 'insemination_date', 'calving_date']));

        return back()->with('success', 'Reproductive dates updated successfully.');
    }
}
