<?php

namespace App\Policies;

use App\Models\HealthRecord;
use App\Models\User;

class HealthRecordPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, HealthRecord $healthRecord): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('health.view', $healthRecord->animal->farm);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, HealthRecord $healthRecord): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('health.edit', $healthRecord->animal->farm);
    }

    public function delete(User $user, HealthRecord $healthRecord): bool
    {
        if ($user->isSuperAdmin()) return true;
        return $user->canInFarm('health.delete', $healthRecord->animal->farm);
    }
}
