<?php

namespace App\Services;

use App\Models\Animal;
use App\Models\Corral;
use App\Models\AnimalPenMovement;
use Carbon\Carbon;

class PenManagementService
{
    /**
     * Move an animal to a corral
     */
    public function moveAnimal(
        Animal $animal,
        int $corralId,
        string $reason = 'transfer',
        ?string $notes = null
    ): AnimalPenMovement {
        $corral = Corral::findOrFail($corralId);

        if ($animal->current_corral_id) {
            $this->exitCorral($animal);
        }

        if ($corral->isFullAttribute()) {
            throw new \Exception("El corral '{$corral->name}' está lleno. Capacidad: {$corral->capacity}");
        }

        $movement = AnimalPenMovement::create([
            'animal_id' => $animal->id,
            'corral_id' => $corralId,
            'entry_date' => now(),
            'reason' => $reason,
            'notes' => $notes,
        ]);

        $animal->update(['current_corral_id' => $corralId]);

        return $movement;
    }

    /**
     * Exit animal from current corral
     */
    public function exitCorral(Animal $animal, ?string $notes = null): void
    {
        if (!$animal->current_corral_id) {
            throw new \Exception('El animal no se encuentra en ningún corral.');
        }

        $currentMovement = $animal->penMovements()
            ->whereNull('exit_date')
            ->first();

        if ($currentMovement) {
            $currentMovement->update([
                'exit_date' => now(),
                'notes' => $notes ?? $currentMovement->notes,
            ]);
        }

        $animal->update(['current_corral_id' => null]);
    }

    /**
     * Get animal's current corral
     */
    public function getCurrentCorral(Animal $animal): ?Corral
    {
        return $animal->currentCorral;
    }

    /**
     * Get animals in a specific corral
     */
    public function getCorralAnimals(Corral $corral)
    {
        return $corral->animals()->get();
    }

    /**
     * Get movement history for an animal
     */
    public function getMovementHistory(Animal $animal)
    {
        return $animal->penMovements()
            ->with('corral')
            ->orderBy('entry_date', 'desc')
            ->get();
    }

    /**
     * Check if corral needs attention
     */
    public function getCorralStatus(Corral $corral): array
    {
        return [
            'corral_id' => $corral->id,
            'name' => $corral->name,
            'occupancy' => $corral->getCurrentOccupancyAttribute(),
            'capacity' => $corral->capacity,
            'occupancy_percentage' => $corral->getOccupancyPercentageAttribute(),
            'is_full' => $corral->isFullAttribute(),
            'is_critical' => $corral->getOccupancyPercentageAttribute() >= 90,
            'available_spots' => $corral->getAvailableCapacityAttribute(),
        ];
    }

    /**
     * Get all corrals status
     */
    public function getAllCorralsStatus()
    {
        return Corral::where('is_active', true)
            ->get()
            ->map(function ($corral) {
                return $this->getCorralStatus($corral);
            });
    }

    /**
     * Get animal movement time in current corral
     */
    public function getTimeInCurrentCorral(Animal $animal): ?int
    {
        if (!$animal->current_corral_id) {
            return null;
        }

        $currentMovement = $animal->penMovements()
            ->whereNull('exit_date')
            ->first();

        if (!$currentMovement) {
            return null;
        }

        return $currentMovement->entry_date->diffInDays(now());
    }

    /**
     * Move multiple animals to a corral
     */
    public function moveMultipleAnimals(array $animalIds, int $corralId, string $reason = 'transfer'): int
    {
        $moved = 0;

        foreach ($animalIds as $animalId) {
            try {
                $animal = Animal::findOrFail($animalId);
                $this->moveAnimal($animal, $corralId, $reason);
                $moved++;
            } catch (\Exception $e) {
                // Continue with next animal
                continue;
            }
        }

        return $moved;
    }
}
