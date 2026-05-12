<?php

namespace App\Policies;

use App\Models\Farm;
use App\Models\User;

class FarmPolicy
{
    public function view(User $user, Farm $farm): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $farm->hasUserAccess($user);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Farm $farm): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->isOwnerOf($farm);
    }

    public function delete(User $user, Farm $farm): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->isOwnerOf($farm);
    }

    public function manageUsers(User $user, Farm $farm): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->isAdminOf($farm);
    }

    public function hasPermission(User $user, Farm $farm, string $permission): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm($permission, $farm);
    }
}
