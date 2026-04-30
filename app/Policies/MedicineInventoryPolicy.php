<?php

namespace App\Policies;

use App\Models\MedicineInventory;
use App\Models\User;

class MedicineInventoryPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, MedicineInventory $medicineInventory): bool
    {
        return $user->id === $medicineInventory->user_id || $user->role === 'admin' || $user->role === 'veterinarian';
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return in_array($user->role, ['admin', 'veterinarian', 'user']);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, MedicineInventory $medicineInventory): bool
    {
        return $user->id === $medicineInventory->user_id || $user->role === 'admin' || $user->role === 'veterinarian';
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, MedicineInventory $medicineInventory): bool
    {
        return $user->id === $medicineInventory->user_id || $user->role === 'admin';
    }
}
