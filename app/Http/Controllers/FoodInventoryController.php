<?php

namespace App\Http\Controllers;

use App\Models\FoodInventory;
use App\Http\Requests\StoreFoodInventoryRequest;
use App\Http\Requests\UpdateFoodInventoryRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;

class FoodInventoryController extends Controller
{
    /**
     * Mostrar lista de inventario de alimentos
     */
    public function index()
    {
        $foodInventory = FoodInventory::query()
            ->with('createdBy:id,name', 'updatedBy:id,name')
            ->orderByDesc('updated_at')
            ->paginate(15);

        return Inertia::render('FoodInventory/Index', [
            'foodInventory' => $foodInventory,
        ]);
    }

    /**
     * Mostrar formulario para crear nuevo registro
     */
    public function create()
    {
        return Inertia::render('FoodInventory/Create');
    }

    /**
     * Guardar nuevo registro de alimento
     */
    public function store(StoreFoodInventoryRequest $request)
    {
        FoodInventory::create($request->validated());

        return redirect()->route('food-inventory.index')
            ->with('success', __('messages.food_inventory.created_success'));
    }

    /**
     * Mostrar formulario para editar registro
     */
    public function edit(FoodInventory $foodInventory)
    {
        return Inertia::render('FoodInventory/Edit', [
            'food' => $foodInventory->load('createdBy:id,name', 'updatedBy:id,name'),
        ]);
    }

    /**
     * Actualizar registro de alimento
     */
    public function update(UpdateFoodInventoryRequest $request, FoodInventory $foodInventory)
    {
        $foodInventory->update($request->validated());

        return redirect()->route('food-inventory.index')
            ->with('success', __('messages.food_inventory.updated_success'));
    }

    /**
     * Eliminar registro de alimento
     */
    public function destroy(FoodInventory $foodInventory)
    {
        try {
            // Los movimientos de inventario se eliminarán automáticamente
            // gracias al evento 'deleting' en el modelo
            $foodInventory->delete();

            return redirect()->route('food-inventory.index')
                ->with('success', __('messages.food_inventory.deleted_success'));
        } catch (\Exception $e) {
            Log::error('Error al eliminar food inventory: ' . $e->getMessage(), [
                'food_id' => $foodInventory->id,
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->route('food-inventory.index')
                ->with('error', 'No se pudo eliminar el alimento. Por favor intente de nuevo.');
        }
    }
}
