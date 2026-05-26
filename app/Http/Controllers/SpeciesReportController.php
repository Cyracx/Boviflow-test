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



    public function index(): Response
    {
        $allReports = $this->reportService->getAllSpeciesReports();
        $comparisons = $this->reportService->compareSpeciesMetrics();

        return Inertia::render('species/reports/index', [
            'species_reports' => $allReports,
            'species_comparison' => $comparisons,
        ]);
    }



    public function show(Request $request, $species)
    {

        if (!is_numeric($species)) {
            return redirect()->route('species-reports.index');
        }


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



    public function compareAnimal(Animal $animal): JsonResponse
    {
        return response()->json(
            $this->comparisonService->compareAnimalToSpecies($animal)
        );
    }



    public function ranking(Animal $animal): JsonResponse
    {
        return response()->json(
            $this->comparisonService->getRankingInSpecies($animal)
        );
    }



    public function costAnalysis(Species $species): JsonResponse
    {
        return response()->json(
            $this->comparisonService->costEffectivenessAnalysis($species)
        );
    }



    public function predictPerformance(Animal $animal): JsonResponse
    {
        return response()->json(
            $this->comparisonService->predictPerformance($animal)
        );
    }



    public function comparableAnimals(Animal $animal): JsonResponse
    {
        return response()->json(
            $this->comparisonService->findComparableAnimalsAcrossSpecies($animal)
        );
    }
}
