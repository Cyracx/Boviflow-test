<?php

namespace App\Policies;

use App\Models\Animal;
use App\Models\User;

class AnimalPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Animal $animal): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('animals.view', $animal->farm);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Animal $animal): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('animals.edit', $animal->farm);
    }

    public function delete(User $user, Animal $animal): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('animals.delete', $animal->farm);
    }

    public function restore(User $user, Animal $animal): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('animals.edit', $animal->farm);
    }

    public function forceDelete(User $user, Animal $animal): bool
    {
        return $user->isSuperAdmin();
    }
}
