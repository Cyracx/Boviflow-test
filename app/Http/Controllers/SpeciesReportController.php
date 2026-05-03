<?php

namespace App\Http\Controllers;

use App\Models\Species;
use App\Models\Animal;
use App\Services\SpeciesReportService;
use App\Services\SpeciesComparisonService;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SpeciesReportController extends Controller
{
    public function __construct(
        private SpeciesReportService $reportService,
        private SpeciesComparisonService $comparisonService
    ) {}

    /**
     * Dashboard de reportes por especie
     */
    public function index(): Response
    {
        $allReports = $this->reportService->getAllSpeciesReports();
        $comparisons = $this->reportService->compareSpeciesMetrics();

        return Inertia::render('species/reports/index', [
            'species_reports' => $allReports,
            'species_comparison' => $comparisons,
        ]);
    }

    /**
     * Reporte detallado de una especie
     */
    public function show(Request $request, $species)
    {
        // Validar que el parámetro sea un ID numérico válido
        if (!is_numeric($species)) {
            return redirect()->route('species-reports.index');
        }

        // Buscar la especie
        $speciesModel = Species::find($species);
        if (!$speciesModel) {
            return redirect()->route('species-reports.index');
        }

        $summary = $this->reportService->getSpeciesSummary($speciesModel);
        $animals = $this->reportService->getSpeciesAnimalsWithStats($speciesModel);
        $underperforming = $this->reportService->getUnderperformingAnimals($speciesModel);
        $topPerformers = $this->reportService->getTopPerformingAnimals($speciesModel);
        $forecast = $this->reportService->getSpeciesProductionForecast($speciesModel);

        return Inertia::render('species/reports/show', [
            'species' => $speciesModel,
            'summary' => $summary,
            'animals' => $animals,
            'underperforming_count' => $underperforming->count(),
            'top_performers' => $topPerformers,
            'forecast' => $forecast,
        ]);
    }

    /**
     * API: Comparación de animales en su especie
     */
    public function compareAnimal(Animal $animal): JsonResponse
    {
        return response()->json(
            $this->comparisonService->compareAnimalToSpecies($animal)
        );
    }

    /**
     * API: Ranking en especie
     */
    public function ranking(Animal $animal): JsonResponse
    {
        return response()->json(
            $this->comparisonService->getRankingInSpecies($animal)
        );
    }

    /**
     * API: Análisis de costo-efectividad
     */
    public function costAnalysis(Species $species): JsonResponse
    {
        return response()->json(
            $this->comparisonService->costEffectivenessAnalysis($species)
        );
    }

    /**
     * API: Predicción de performance
     */
    public function predictPerformance(Animal $animal): JsonResponse
    {
        return response()->json(
            $this->comparisonService->predictPerformance($animal)
        );
    }

    /**
     * API: Comparar animales similares en diferentes especies
     */
    public function comparableAnimals(Animal $animal): JsonResponse
    {
        return response()->json(
            $this->comparisonService->findComparableAnimalsAcrossSpecies($animal)
        );
    }
}
