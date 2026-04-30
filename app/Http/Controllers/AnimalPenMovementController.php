<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\Corral;
use App\Models\AnimalPenMovement;
use App\Services\PenManagementService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnimalPenMovementController extends Controller
{
    protected PenManagementService $penService;

    public function __construct(PenManagementService $penService)
    {
        $this->penService = $penService;
    }

    /**
     * Display all pen movements
     */
    public function index(): Response
    {
        $movements = AnimalPenMovement::with(['animal', 'corral'])
            ->orderBy('entry_date', 'desc')
            ->paginate(50);

        return Inertia::render('pen-movements/index', [
            'movements' => $movements,
        ]);
    }

    /**
     * Show movements for a specific animal
     */
    public function animalHistory(Animal $animal): Response
    {
        $movements = $animal->penMovements()
            ->with('corral')
            ->orderBy('entry_date', 'desc')
            ->get();

        return Inertia::render('pen-movements/animal-history', [
            'animal' => [
                'id' => $animal->id,
                'ear_number' => $animal->ear_number,
            ],
            'movements' => $movements->map(function ($movement) {
                return [
                    'id' => $movement->id,
                    'corral_id' => $movement->corral_id,
                    'corral' => [
                        'id' => $movement->corral->id,
                        'name' => $movement->corral->name,
                    ],
                    'entry_date' => $movement->entry_date,
                    'exit_date' => $movement->exit_date,
                    'reason' => $movement->reason,
                    'notes' => $movement->notes,
                    'is_current' => $movement->getIsCurrentAttribute(),
                    'duration_days' => $movement->getDurationDaysAttribute(),
                ];
            }),
        ]);
    }

    /**
     * Move animal to a corral
     */
    public function moveAnimal(Request $request, Animal $animal)
    {
        $validated = $request->validate([
            'corral_id' => 'required|exists:corrals,id',
            'reason' => 'required|in:birth,transfer,breeding,treatment,weaning,other',
            'notes' => 'nullable|string',
        ]);

        try {
            $this->penService->moveAnimal(
                $animal,
                $validated['corral_id'],
                $validated['reason'],
                $validated['notes'] ?? null
            );

            return redirect()->back()
                ->with('message', 'Animal movido al corral exitosamente.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Return animal from current corral
     */
    public function exitCorral(Animal $animal, Request $request)
    {
        $validated = $request->validate([
            'notes' => 'nullable|string',
        ]);

        try {
            $this->penService->exitCorral($animal, $validated['notes'] ?? null);

            return redirect()->back()
                ->with('message', 'Animal retirado del corral exitosamente.');
        } catch (\Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    /**
     * Get movement history for animal (API)
     */
    public function getAnimalMovements(Animal $animal)
    {
        $movements = $animal->penMovements()
            ->with('corral')
            ->orderBy('entry_date', 'desc')
            ->get();

        return response()->json($movements);
    }

    /**
     * Get corral history (API)
     */
    public function getCorralHistory(Corral $corral)
    {
        $movements = $corral->penMovements()
            ->with('animal')
            ->orderBy('entry_date', 'desc')
            ->get();

        return response()->json($movements);
    }
}
