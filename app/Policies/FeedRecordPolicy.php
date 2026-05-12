<?php

namespace App\Policies;

use App\Models\FeedRecord;
use App\Models\User;

class FeedRecordPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, FeedRecord $feedRecord): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('feed.view', $feedRecord->animal->farm);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, FeedRecord $feedRecord): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('feed.edit', $feedRecord->animal->farm);
    }

    public function delete(User $user, FeedRecord $feedRecord): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('feed.delete', $feedRecord->animal->farm);
    }
}
