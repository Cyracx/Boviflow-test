<?php

namespace App\Services;

use App\Models\Species;
use App\Models\Animal;
use Illuminate\Support\Collection;



class SpeciesService
{


    public function getActiveSpecies(): Collection
    {
        return Species::active()->get();
    }



    public function getSpeciesWithParameters(): Collection
    {
        return Species::active()->with('parameters')->get();
    }



    public function getSpeciesByName(string $name): ?Species
    {
        return Species::where('name', $name)->first();
    }



    public function getSpeciesById(int $id): ?Species
    {
        return Species::find($id);
    }



    public function isValidBirthWeight(Species $species, float $weight): bool
    {
        return $species->isValidBirthWeight($weight);
    }



    public function isNormalDailyWeightGain(Species $species, float $gain): bool
    {
        return $species->isNormalDailyWeightGain($gain);
    }



    public function getWeightRangeForStage(Species $species, string $stage): ?array
    {
        $params = $species->getParameters();
        if (!$params) return null;

        return match ($stage) {
            'birth' => [
                'min' => $params->birth_weight_min,
                'max' => $params->birth_weight_max,
            ],
            'weaning' => $params->weaning_weight_min ? [
                'min' => $params->weaning_weight_min,
                'max' => $params->weaning_weight_max,
            ] : null,
            'one_year' => $params->one_year_weight_min ? [
                'min' => $params->one_year_weight_min,
                'max' => $params->one_year_weight_max,
            ] : null,
            default => null,
        };
    }



    public function compareWeightGainToSpecies(Animal $animal): array
    {
        if (!$animal->species || !$animal->daily_weight_gain) {
            return [
                'status' => 'unknown',
                'message' => 'No se pudo comparar'
            ];
        }

        $range = $animal->species->getDailyWeightGainRange();
        $gain = $animal->daily_weight_gain;

        if ($gain < $range['min']) {
            return [
                'status' => 'below',
                'message' => "Ganancia por debajo del rango ({$gain} kg/día < {$range['min']} kg/día)",
                'value' => $gain,
                'min' => $range['min'],
                'max' => $range['max'],
            ];
        }

        if ($gain > $range['max']) {
            return [
                'status' => 'above',
                'message' => "Ganancia por encima del rango ({$gain} kg/día > {$range['max']} kg/día)",
                'value' => $gain,
                'min' => $range['min'],
                'max' => $range['max'],
            ];
        }

        return [
            'status' => 'normal',
            'message' => "Ganancia dentro del rango normal ({$gain} kg/día)",
            'value' => $gain,
            'min' => $range['min'],
            'max' => $range['max'],
        ];
    }



    public function validateGestation(Animal $animal, ?\DateTime $referenceDate = null): array
    {
        if (!$animal->species || (!$animal->mating_date && !$animal->insemination_date)) {
            return [
                'is_pregnant' => false,
                'message' => 'Sin datos de apareamiento/inseminación'
            ];
        }

        $ref = $referenceDate ?? now();
        $matDate = $animal->insemination_date ?? $animal->mating_date;
        $daysSince = $matDate->diffInDays($ref);

        $gestationMin = $animal->species->parameters->gestation_days_min;
        $gestationMax = $animal->species->parameters->gestation_days_max;

        if ($animal->calving_date && $animal->calving_date <= $ref) {
            return [
                'is_pregnant' => false,
                'message' => 'Ya ha parido',
                'days_since_mating' => $daysSince,
            ];
        }

        $isPregnant = $daysSince >= 1 && $daysSince <= $gestationMax;

        if (!$isPregnant && $daysSince > 0 && $daysSince < 30) {
            return [
                'is_pregnant' => false,
                'message' => "Demasiado pronto para confirmar gestación ({$daysSince} días)",
                'days_since_mating' => $daysSince,
            ];
        }

        if ($isPregnant) {
            $daysRemaining = max(0, $gestationMax - $daysSince);
            $estimatedCalvingDate = $matDate->copy()->addDays($gestationMax);

            return [
                'is_pregnant' => true,
                'message' => "Gestación en progreso",
                'days_since_mating' => $daysSince,
                'days_remaining' => $daysRemaining,
                'estimated_calving_date' => $estimatedCalvingDate,
                'gestation_range' => "$gestationMin-$gestationMax días",
            ];
        }

        return [
            'is_pregnant' => false,
            'message' => "Fuera del período de gestación esperado",
            'days_since_mating' => $daysSince,
        ];
    }



    public function getCapabilities(Species $species): array
    {
        return [
            'supports_milking' => $species->supportsMilking(),
            'supports_wool' => $species->supportsWool(),
            'supports_reproduction' => $species->supportsReproduction(),
        ];
    }



    public function formatRange(array $range, int $decimals = 2): string
    {
        return number_format($range['min'], $decimals) . ' - ' . number_format($range['max'], $decimals);
    }
}
