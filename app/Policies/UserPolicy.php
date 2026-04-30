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

    /**
     * Determinar si el usuario puede ver otros usuarios
     */
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determinar si el usuario puede ver un usuario específico
     */
    public function view(User $user, User $model): bool
    {
        return $user->isAdmin() || $user->id === $model->id;
    }

    /**
     * Determinar si el usuario puede crear usuarios
     */
    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determinar si el usuario puede actualizar un usuario
     */
    public function update(User $user, User $model): bool
    {
        return $user->isAdmin() || $user->id === $model->id;
    }

    /**
     * Determinar si el usuario puede eliminar un usuario
     */
    public function delete(User $user, User $model): bool
    {
        return $user->isAdmin() && !$model->protected_from_deletion;
    }
}
