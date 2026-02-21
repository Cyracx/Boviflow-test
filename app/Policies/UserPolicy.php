<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    /**
     * Verificar si el usuario es administrador
     */
    public function isAdmin(User $user): bool
    {
        return $user->isAdmin();
    }
}
