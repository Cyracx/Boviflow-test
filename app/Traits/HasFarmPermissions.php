<?php

namespace App\Traits;

use App\Models\Farm;
use App\Enums\FarmRole;
use Illuminate\Support\Facades\Auth;



trait HasFarmPermissions
{


    public function canInFarm(string $permission, Farm $farm): bool
    {

        if ($farm->owner_id === $this->id) {
            return true;
        }


        $farmUser = $farm->users()
            ->where('user_id', $this->id)
            ->first();

        if (!$farmUser) {
            return false;
        }


        $role = FarmRole::tryFrom($farmUser->pivot->role);

        if (!$role) {
            return false;
        }

        return $role->hasPermission($permission);
    }



    public function roleInFarm(Farm $farm): ?FarmRole
    {

        if ($farm->owner_id === $this->id) {
            return FarmRole::OWNER;
        }

        $farmUser = $farm->users()
            ->where('user_id', $this->id)
            ->first();

        if (!$farmUser) {
            return null;
        }

        return FarmRole::tryFrom($farmUser->pivot->role);
    }



    public function isOwnerOf(Farm $farm): bool
    {
        return $farm->owner_id === $this->id;
    }



    public function isAdminOf(Farm $farm): bool
    {
        $role = $this->roleInFarm($farm);
        return $role === FarmRole::OWNER;
    }
}
