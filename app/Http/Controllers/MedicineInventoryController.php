<?php

namespace App\Http\Controllers;

use App\Models\MedicineInventory;
use App\Http\Requests\StoreMedicineInventoryRequest;
use App\Http\Requests\UpdateMedicineInventoryRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class MedicineInventoryController extends Controller
{


    public function index()
    {
        $medicineInventory = MedicineInventory::query()
            ->with('createdBy:id,name', 'updatedBy:id,name')
            ->orderByDesc('updated_at')
            ->paginate(15);

        return Inertia::render('MedicineInventory/Index', [
            'medicineInventory' => $medicineInventory,
        ]);
    }



    public function create()
    {
        return Inertia::render('MedicineInventory/Create');
    }



    public function store(StoreMedicineInventoryRequest $request)
    {
        MedicineInventory::create($request->validated());

        return redirect()->route('medicine-inventory.index')
            ->with('success', __('messages.medicine_inventory.created_success'));
    }



    public function edit(MedicineInventory $medicineInventory)
    {
        return Inertia::render('MedicineInventory/Edit', [
            'medicine' => $medicineInventory->load('createdBy:id,name', 'updatedBy:id,name'),
        ]);
    }



    public function update(UpdateMedicineInventoryRequest $request, MedicineInventory $medicineInventory)
    {
        $medicineInventory->update($request->validated());

        return redirect()->route('medicine-inventory.index')
            ->with('success', __('messages.medicine_inventory.updated_success'));
    }



    public function destroy(MedicineInventory $medicineInventory)
    {
        try {


            $medicineInventory->delete();

            return redirect()->route('medicine-inventory.index')
                ->with('success', __('messages.medicine_inventory.deleted_success'));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Error al eliminar medicine inventory: ' . $e->getMessage(), [
                'medicine_id' => $medicineInventory->id,
                'trace' => $e->getTraceAsString()
            ]);

            return redirect()->route('medicine-inventory.index')
                ->with('error', 'No se pudo eliminar el medicamento. Por favor intente de nuevo.');
        }
    }
}
