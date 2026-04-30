<?php

namespace App\Policies;

use App\Models\HealthRecord;
use App\Models\User;

class HealthRecordPolicy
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
    public function view(User $user, HealthRecord $healthRecord): bool
    {
        return $user->id === $healthRecord->animal->user_id ||
            $user->role === 'admin' ||
            $user->role === 'veterinarian';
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
    public function update(User $user, HealthRecord $healthRecord): bool
    {
        return $user->id === $healthRecord->animal->user_id ||
            $user->role === 'admin' ||
            $user->role === 'veterinarian';
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, HealthRecord $healthRecord): bool
    {
        return $user->id === $healthRecord->animal->user_id || $user->role === 'admin';
    }
}
