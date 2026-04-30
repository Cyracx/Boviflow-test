<?php

namespace App\Http\Controllers;

use App\Models\Corral;
use App\Models\Animal;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CorralController extends Controller
{
    /**
     * Display a listing of corrals
     */
    public function index(): Response
    {
        $corrals = Corral::with('animals')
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
        $validated = $request->validate([
            'name' => 'required|string|unique:corrals',
            'location' => 'nullable|string',
            'description' => 'nullable|string',
            'capacity' => 'required|integer|min:1',
            'type' => 'required|in:breeding,grazing,quarantine,hospital,weaning,fattening,other',
            'is_active' => 'boolean',
        ]);

        $corral = Corral::create($validated);

        return redirect()->route('corrals.show', $corral)
            ->with('message', 'Corral creado exitosamente.');
    }

    /**
     * Display the specified corral
     */
    public function show(Corral $corral): Response
    {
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
        $validated = $request->validate([
            'name' => 'required|string|unique:corrals,name,' . $corral->id,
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
        // Check if corral has animals
        if ($corral->animals()->count() > 0) {
            return back()->with('error', 'No se puede eliminar un corral con animales. Mueve los animales primero.');
        }

        $corral->delete();

        return redirect()->route('corrals.index')
            ->with('message', 'Corral eliminado exitosamente.');
    }

    /**
     * Get current animals in corral (API endpoint)
     */
    public function getCurrentAnimals(Corral $corral)
    {
        $animals = $corral->animals()->get();

        return response()->json($animals);
    }
}
