<?php

namespace App\Policies;

use App\Models\FoodInventory;
use App\Models\Farm;
use App\Models\User;

class FoodInventoryPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, FoodInventory $foodInventory): bool
    {
        if ($user->isSuperAdmin()) return true;
        $farm = Farm::find($foodInventory->farm_id);
        return $farm && $user->canInFarm('inventory.view', $farm);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, FoodInventory $foodInventory): bool
    {
        if ($user->isSuperAdmin()) return true;
        $farm = Farm::find($foodInventory->farm_id);
        return $farm && $user->canInFarm('inventory.edit', $farm);
    }

    public function delete(User $user, FoodInventory $foodInventory): bool
    {
        if ($user->isSuperAdmin()) return true;
        $farm = Farm::find($foodInventory->farm_id);
        return $farm && $user->canInFarm('inventory.delete', $farm);
    }
}
