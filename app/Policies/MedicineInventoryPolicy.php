<?php

namespace App\Policies;

use App\Models\MedicineInventory;
use App\Models\Farm;
use App\Models\User;

class MedicineInventoryPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, MedicineInventory $medicineInventory): bool
    {
        if ($user->isSuperAdmin()) return true;
        $farm = Farm::find($medicineInventory->farm_id);
        return $farm && $user->canInFarm('inventory.view', $farm);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, MedicineInventory $medicineInventory): bool
    {
        if ($user->isSuperAdmin()) return true;
        $farm = Farm::find($medicineInventory->farm_id);
        return $farm && $user->canInFarm('inventory.edit', $farm);
    }

    public function delete(User $user, MedicineInventory $medicineInventory): bool
    {
        if ($user->isSuperAdmin()) return true;
        $farm = Farm::find($medicineInventory->farm_id);
        return $farm && $user->canInFarm('inventory.delete', $farm);
    }
}
