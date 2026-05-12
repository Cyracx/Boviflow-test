<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Species;
use App\Exports\AnimalsExport;
use App\Imports\AnimalsImport;
use App\Http\Requests\StoreAnimalRequest;
use App\Http\Requests\UpdateAnimalRequest;
use App\Traits\EnsureUserFarmAccess;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class AnimalController extends Controller
{
    use EnsureUserFarmAccess;
    public function index()
    {
        // ✅ Obtener farm_id y verificar acceso (usando trait)
        $farmId = $this->getUserFarmId();

        // Optimizado: Solo cargar campos específicos + cachés, no accessors caros
        $animals = Animal::query()
            ->where('farm_id', $farmId) // ✅ FILTRO MULTI-TENANT
            ->select([
                'id',
                'uuid',
                'farm_id',
                'ear_number',
                'sex',
                'breed',
                'species_id',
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
            ->with(['currentCorral', 'species'])
            ->withSum('healthRecords', 'cost')
            ->withSum('feedRecords', 'cost')
            ->get()
            ->map(function ($animal) {
                // Calcular total de inversión de salud + alimentación
                $totalCost = ($animal->health_records_sum_cost ?? 0) +
                    ($animal->feed_records_sum_cost ?? 0);

                return [
                    'id' => $animal->id,
                    'uuid' => $animal->uuid,
                    'ear_number' => $animal->ear_number,
                    'sex' => $animal->sex,
                    'breed' => $animal->breed,
                    'purpose' => $animal->purpose,
                    'species_id' => $animal->species_id,
                    'species' => $animal->species ? [
                        'id' => $animal->species->id,
                        'name' => $animal->species->name,
                        'display_name' => $animal->species->display_name,
                    ] : null,
                    'birth_date' => $animal->birth_date?->format('Y-m-d'),
                    'birth_weight' => $animal->birth_weight,
                    'weaning_weight' => $animal->weaning_weight,
                    'weaning_age_days' => $animal->weaning_age_days,
                    'one_year_weight' => $animal->one_year_weight,
                    'current_weight' => $animal->current_weight,
                    'daily_weight_gain' => $animal->daily_weight_gain,
                    'status' => $animal->status,
                    'cached_total_cost' => $totalCost,
                    'total_cost_formatted' => '$' . number_format($totalCost, 2, ',', '.') . ' MXN',
                    'cached_health_score' => $animal->cached_health_score,
                    'is_pregnant' => $animal->is_pregnant,
                    'gestation_days' => $animal->gestation_days,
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
        // Cargar todas las especies activas para el selector
        $species = Species::active()->get()->map(fn($s) => [
            'id' => $s->id,
            'name' => $s->name,
            'display_name' => $s->display_name,
        ]);

        return Inertia::render('animals/create', [
            'species' => $species
        ]);
    }

    public function store(StoreAnimalRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        // Add farm_id from session (required for multi-tenant)
        if ($farmId = session('farm_id')) {
            $validated['farm_id'] = $farmId;
        }

        Animal::create($validated);

        return redirect()->route('farm.animals.index', ['farm' => session('farm_id')])->with('success', 'Animal created successfully.');
    }

    public function update(UpdateAnimalRequest $request, Animal $animal): RedirectResponse
    {
        $animal->update($request->validated());

        return redirect()->route('farm.animals.index', ['farm' => session('farm_id')])->with('success', 'Animal updated successfully.');
    }

    public function show(Animal $animal): Response
    {
        // ✅ Verificar acceso a la granja del animal (usando trait)
        $this->ensureResourceBelongsToUserFarm($animal);
        $animal = $animal
            ->load([
                'species',
                'currentCorral',
                'healthRecords' => fn($query) => $query->orderBy('record_date', 'desc'),
                'feedRecords' => fn($query) => $query->orderBy('record_date', 'desc'),
                'reproductiveRecords' => fn($query) => $query->orderBy('created_at', 'desc')
            ])
            ->loadSum('healthRecords', 'cost')
            ->loadSum('feedRecords', 'cost');

        // Calcular costo total
        $healthCost = $animal->health_records_sum_cost ?? 0;
        $feedCost = $animal->feed_records_sum_cost ?? 0;
        $totalCost = $healthCost + $feedCost;

        // Calcular peso ganado
        $weightGained = ($animal->current_weight ?? 0) - ($animal->birth_weight ?? 0);

        // Calcular costo por kg ganado
        $costPerKgGained = 0;
        if ($weightGained > 0) {
            $costPerKgGained = round($totalCost / $weightGained, 2);
        }

        // Calcular índice de rentabilidad
        $profitabilityScore = 0;
        if ($animal->daily_weight_gain && $animal->daily_weight_gain > 0) {
            $profitabilityScore = round($costPerKgGained / $animal->daily_weight_gain, 2);
        }

        // Mapear datos - el health_score se calcula en tiempo real del accessor
        $animalData = $animal->toArray();
        $animalData['total_cost'] = $totalCost;
        $animalData['total_cost_formatted'] = '$' . number_format($totalCost, 2, ',', '.') . ' MXN';
        $animalData['cost_per_kg_gained'] = $costPerKgGained;
        $animalData['cost_per_kg_formatted'] = '$' . number_format($costPerKgGained, 2, ',', '.') . ' MXN';
        $animalData['profitability_score'] = $profitabilityScore;
        // Agregar health_score calculado en tiempo real
        $animalData['health_score'] = $animal->health_score;

        return Inertia::render('animals/show', [
            'animal' => $animalData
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

            $importer = new AnimalsImport($this->getUserFarmId());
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

    public function destroy(Animal $animal): JsonResponse
    {
        // Solo admins pueden eliminar animales
        if (Auth::user()->role !== 'admin') {
            return response()->json(
                ['message' => 'No tienes permiso para eliminar animales.'],
                403
            );
        }

        try {
            $animal->delete();
            return response()->json(
                ['message' => 'Animal eliminado exitosamente.'],
                200
            );
        } catch (\Exception $e) {
            Log::error('Error deleting animal: ' . $e->getMessage());
            return response()->json(
                ['message' => 'Error al eliminar el animal.'],
                500
            );
        }
    }
}
