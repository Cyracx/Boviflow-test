<?php

namespace App\Http\Controllers;

use App\Models\Species;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class SpeciesController extends Controller
{
    /**
     * Obtener todas las especies activas con sus parámetros
     * Endpoint: GET /api/species
     */
    public function index(): JsonResponse
    {
        $species = Species::active()
            ->with('parameters')
            ->get()
            ->map(fn($s) => [
                'id' => $s->id,
                'name' => $s->name,
                'display_name' => $s->display_name,
                'scientific_name' => $s->scientific_name,
                'description' => $s->description,
                'parameters' => $s->parameters ? [
                    'birth_weight_min' => $s->parameters->birth_weight_min,
                    'birth_weight_max' => $s->parameters->birth_weight_max,
                    'weaning_weight_min' => $s->parameters->weaning_weight_min,
                    'weaning_weight_max' => $s->parameters->weaning_weight_max,
                    'weaning_age_min' => $s->parameters->weaning_age_min,
                    'weaning_age_max' => $s->parameters->weaning_age_max,
                    'one_year_weight_min' => $s->parameters->one_year_weight_min,
                    'one_year_weight_max' => $s->parameters->one_year_weight_max,
                    'expected_daily_weight_gain_min' => $s->parameters->expected_daily_weight_gain_min,
                    'expected_daily_weight_gain_max' => $s->parameters->expected_daily_weight_gain_max,
                    'gestation_days_min' => $s->parameters->gestation_days_min,
                    'gestation_days_avg' => $s->parameters->gestation_days_avg,
                    'gestation_days_max' => $s->parameters->gestation_days_max,
                    'supports_milking' => $s->parameters->supports_milking,
                    'expected_wool_production_kg' => $s->parameters->expected_wool_production_kg,
                    'lactation_cycle_days' => $s->parameters->lactation_cycle_days,
                ] : null,
            ]);

        return response()->json($species);
    }

    /**
     * Obtener una especie específica con todos sus parámetros
     * Endpoint: GET /api/species/{id}
     */
    public function show(Species $species): JsonResponse
    {
        $species->load('parameters');

        return response()->json([
            'id' => $species->id,
            'name' => $species->name,
            'display_name' => $species->display_name,
            'scientific_name' => $species->scientific_name,
            'description' => $species->description,
            'active' => $species->active,
            'parameters' => $species->parameters ? [
                'birth_weight_min' => $species->parameters->birth_weight_min,
                'birth_weight_max' => $species->parameters->birth_weight_max,
                'weaning_weight_min' => $species->parameters->weaning_weight_min,
                'weaning_weight_max' => $species->parameters->weaning_weight_max,
                'weaning_age_min' => $species->parameters->weaning_age_min,
                'weaning_age_max' => $species->parameters->weaning_age_max,
                'one_year_weight_min' => $species->parameters->one_year_weight_min,
                'one_year_weight_max' => $species->parameters->one_year_weight_max,
                'expected_daily_weight_gain_min' => $species->parameters->expected_daily_weight_gain_min,
                'expected_daily_weight_gain_max' => $species->parameters->expected_daily_weight_gain_max,
                'gestation_days_min' => $species->parameters->gestation_days_min,
                'gestation_days_avg' => $species->parameters->gestation_days_avg,
                'gestation_days_max' => $species->parameters->gestation_days_max,
                'supports_milking' => $species->parameters->supports_milking,
                'expected_wool_production_kg' => $species->parameters->expected_wool_production_kg,
                'lactation_cycle_days' => $species->parameters->lactation_cycle_days,
            ] : null,
        ]);
    }

    /**
     * Obtener solo los datos de selector para formularios
     * Endpoint: GET /api/species/selector/list
     * Retorna lista simplificada para dropdowns
     */
    public function selectorList(): JsonResponse
    {
        $species = Species::active()
            ->select(['id', 'name', 'display_name'])
            ->get();

        return response()->json($species);
    }
}
