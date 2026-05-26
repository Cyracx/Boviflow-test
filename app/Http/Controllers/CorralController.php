<?php

namespace App\Http\Controllers;

use App\Models\Corral;
use App\Models\Animal;
use App\Traits\EnsureUserFarmAccess;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CorralController extends Controller
{
    use EnsureUserFarmAccess;
    /**
     * Display a listing of corrals
     */
    public function index(): Response
    {
        // ✅ Obtener farm_id del usuario (usando trait)
        $farmId = $this->getUserFarmId();

        $corrals = Corral::where('farm_id', $farmId)
            ->with(['animals'])
            ->get()
            ->map(function ($corral) {
                return [
                    'id' => $corral->id,
                    'name' => $corral->name,
                    'location' => $corral->location,
                    'description' => $corral->description,
                    'type' => $corral->type,
                    'capacity' => $corral->capacity,
                    'is_active' => $corral->is_active,
                    'current_occupancy' => $corral->getCurrentOccupancyAttribute(),
                    'available_capacity' => $corral->getAvailableCapacityAttribute(),
                    'occupancy_percentage' => $corral->getOccupancyPercentageAttribute(),
                    'is_full' => $corral->isFullAttribute(),
                    'animals_count' => $corral->animals->count(),
                ];
            });

        return Inertia::render('corrals/index', [
            'corrals' => $corrals,
        ]);
    }

    /**
     * Show the form for creating a new corral
     */
    public function create(): Response
    {
        return Inertia::render('corrals/create');
    }

    /**
     * Store a newly created corral
     */
    public function store(Request $request)
    {
        $farmId = $this->getUserFarmId();

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                Rule::unique('corrals', 'name')->where(fn ($query) => $query->where('farm_id', $farmId)),
            ],
            'location' => 'nullable|string',
            'description' => 'nullable|string',
            'capacity' => 'required|integer|min:1',
            'type' => 'required|in:breeding,grazing,quarantine,hospital,weaning,fattening,other',
            'is_active' => 'boolean',
        ]);

        $validated['farm_id'] = $farmId;

        Corral::create($validated);

        return redirect()->route('corrals.index')
            ->with('message', 'Corral creado exitosamente.');
    }

    /**
     * Display the specified corral
     */
    public function show(Corral $corral): Response
    {
        $this->ensureResourceBelongsToUserFarm($corral);

        $corral->load('animals');

        return Inertia::render('corrals/show', [
            'corral' => [
                'id' => $corral->id,
                'name' => $corral->name,
                'location' => $corral->location,
                'description' => $corral->description,
                'type' => $corral->type,
                'capacity' => $corral->capacity,
                'is_active' => $corral->is_active,
                'current_occupancy' => $corral->getCurrentOccupancyAttribute(),
                'available_capacity' => $corral->getAvailableCapacityAttribute(),
                'occupancy_percentage' => $corral->getOccupancyPercentageAttribute(),
                'is_full' => $corral->isFullAttribute(),
                'animals' => $corral->animals->map(function ($animal) {
                    return [
                        'id' => $animal->id,
                        'uuid' => $animal->uuid,
                        'ear_number' => $animal->ear_number,
                        'sex' => $animal->sex,
                        'birth_date' => $animal->birth_date,
                        'status' => $animal->status,
                        'current_weight' => $animal->current_weight,
                        'formatted_age' => $animal->formatted_age,
                    ];
                }),
                'created_at' => $corral->created_at,
                'updated_at' => $corral->updated_at,
            ],
        ]);
    }

    /**
     * Show the form for editing the specified corral
     */
    public function edit(Corral $corral): Response
    {
        $this->ensureResourceBelongsToUserFarm($corral);

        return Inertia::render('corrals/edit', [
            'corral' => [
                'id' => $corral->id,
                'name' => $corral->name,
                'location' => $corral->location,
                'description' => $corral->description,
                'type' => $corral->type,
                'capacity' => $corral->capacity,
                'is_active' => $corral->is_active,
            ],
        ]);
    }

    /**
     * Update the specified corral
     */
    public function update(Request $request, Corral $corral)
    {
        $this->ensureResourceBelongsToUserFarm($corral);
        $farmId = $this->getUserFarmId();

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                Rule::unique('corrals', 'name')
                    ->where(fn ($query) => $query->where('farm_id', $farmId))
                    ->ignore($corral->id),
            ],
            'location' => 'nullable|string',
            'description' => 'nullable|string',
            'capacity' => 'required|integer|min:1',
            'type' => 'required|in:breeding,grazing,quarantine,hospital,weaning,fattening,other',
            'is_active' => 'boolean',
        ]);

        $corral->update($validated);

        return redirect()->route('corrals.show', $corral)
            ->with('message', 'Corral actualizado exitosamente.');
    }

    /**
     * Delete the specified corral
     */
    public function destroy(Corral $corral)
    {
        $this->ensureResourceBelongsToUserFarm($corral);

        // Check if corral has animals
        if ($corral->animals()->count() > 0) {
            return back()->withErrors([
                'corral' => 'No se puede eliminar un corral con animales. Mueve los animales primero.',
            ]);
        }

        if ($corral->penMovements()->count() > 0) {
            return back()->withErrors([
                'corral' => 'No se puede eliminar un corral con historial de movimientos.',
            ]);
        }

        try {
            $corral->delete();
        } catch (QueryException) {
            return back()->withErrors([
                'corral' => 'No se pudo eliminar el corral porque tiene registros relacionados.',
            ]);
        }

        return redirect()->route('corrals.index')
            ->with('message', 'Corral eliminado exitosamente.');
    }

    /**
     * Get current animals in corral (API endpoint)
     */
    public function getCurrentAnimals(Corral $corral)
    {
        $this->ensureResourceBelongsToUserFarm($corral);

        $animals = $corral->animals()->get();

        return response()->json($animals);
    }
}
