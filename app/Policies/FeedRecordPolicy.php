<?php

namespace App\Policies;

use App\Models\FeedRecord;
use App\Models\User;

class FeedRecordPolicy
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
    public function view(User $user, FeedRecord $feedRecord): bool
    {
        return $user->id === $feedRecord->animal->user_id || $user->role === 'admin';
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->role !== 'guest';
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, FeedRecord $feedRecord): bool
    {
        return $user->id === $feedRecord->animal->user_id || $user->role === 'admin';
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, FeedRecord $feedRecord): bool
    {
        return $user->id === $feedRecord->animal->user_id || $user->role === 'admin';
    }
}
