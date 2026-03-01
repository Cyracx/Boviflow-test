<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Exports\AnimalsExport;
use App\Imports\AnimalsImport;
use App\Http\Requests\StoreAnimalRequest;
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
        $animals = Animal::query()
            ->withSum('healthRecords', 'cost')
            ->withSum('feedRecords', 'cost')
            ->get()
            ->map(function ($animal) {
                $animal->total_cost = $animal->health_records_sum_cost + $animal->feed_records_sum_cost;
                return $animal;
            });

        return Inertia::render('animals/index', [
            'animals' => $animals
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

    public function show(Animal $animal): Response
    {
        $animal->load([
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
            
            // Add headers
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
            
            // Create CSV content in memory
            $output = fopen('php://memory', 'r+');
            
            // Set BOM for UTF-8 CSV
            fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));
            
            // Write headers
            fputcsv($output, $headers, ',', '"');
            
            // Write data
            foreach ($data as $row) {
                fputcsv($output, $row, ',', '"');
            }
            
            // Get the content
            rewind($output);
            $csv = stream_get_contents($output);
            fclose($output);
            
            $filename = 'animals_' . now()->format('Y-m-d_H-i-s') . '.csv';
            
            // Return download response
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

            // Import the file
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
    public function importTemplate(): \Illuminate\Http\Response
    {
        try {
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
            ];

            // Sample data
            $sampleData = [
                ['001', 'M', '15/01/2023', '35.5', '50.2', '120.0', '250.5', '15/02/2025', 'active', '', '', ''],
                ['002', 'F', '20/01/2023', '34.2', '48.5', '115.0', '240.0', '15/02/2025', 'active', '10/12/2024', '12/12/2024', ''],
                ['003', 'M', '25/01/2023', '36.1', '52.0', '125.0', '260.0', '15/02/2025', 'sold', '', '', ''],
            ];

            // Create CSV content
            $output = fopen('php://memory', 'r+');
            
            // Set BOM for UTF-8
            fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));
            
            // Write headers
            fputcsv($output, $headers, ',', '"');
            
            // Write sample data
            foreach ($sampleData as $row) {
                fputcsv($output, $row, ',', '"');
            }
            
            // Get content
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
}
