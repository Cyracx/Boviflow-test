<?php

namespace App\Policies;

use App\Models\User;
use App\Models\AlertNotification;

class AlertNotificationPolicy
{
    public function view(User $user, AlertNotification $alert): bool
    {
        return $user->id === $alert->user_id || $user->role === 'admin';
    }

    public function delete(User $user, AlertNotification $alert): bool
    {
        return $user->id === $alert->user_id || $user->role === 'admin';
    }
}
