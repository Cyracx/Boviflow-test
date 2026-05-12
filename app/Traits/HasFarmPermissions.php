<?php

namespace App\Traits;

use App\Models\Farm;
use App\Enums\FarmRole;
use Illuminate\Support\Facades\Auth;

/**
 * Trait para verificar permisos de usuario en una granja
 * Integrado con FarmRole enum
 *
 * @mixin \App\Models\User
 * @property int $id
 */
trait HasFarmPermissions
{
    /**
     * Verificar si el usuario tiene un permiso en una granja específica
     */
    public function canInFarm(string $permission, Farm $farm): bool
    {
        // El dueño siempre tiene todos los permisos
        if ($farm->owner_id === $this->id) {
            return true;
        }

        // Obtener el rol del usuario en esta granja
        $farmUser = $farm->users()
            ->where('user_id', $this->id)
            ->first();

        if (!$farmUser) {
            return false;
        }

        // Obtener el enum del rol
        $role = FarmRole::tryFrom($farmUser->pivot->role);

        if (!$role) {
            return false;
        }

        return $role->hasPermission($permission);
    }

    /**
     * Obtener el rol del usuario en una granja
     */
    public function roleInFarm(Farm $farm): ?FarmRole
    {
        // El dueño es admin automáticamente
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

    /**
     * Verificar si el usuario es owner de la granja
     */
    public function isOwnerOf(Farm $farm): bool
    {
        return $farm->owner_id === $this->id;
    }

    /**
     * Verificar si el usuario es admin de la granja
     */
    public function isAdminOf(Farm $farm): bool
    {
        $role = $this->roleInFarm($farm);
        return $role === FarmRole::OWNER;
    }
}
