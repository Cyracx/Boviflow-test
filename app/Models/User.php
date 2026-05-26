<?php

namespace App\Models;


use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use App\Notifications\ResetPasswordNotification;
use App\Traits\HasFarmPermissions;

class User extends Authenticatable
{

    use HasFactory, Notifiable, TwoFactorAuthenticatable, HasFarmPermissions;



    protected $fillable = [
        'name',
        'last_name',
        'email',
        'password',
        'role',
        'status',
        'protected_from_deletion',
        'locale',
        'last_activity_at',
        'email_verified_at',
        'access_token',
        'can_access',
        'is_super_admin',

    ];



    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];



    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'last_activity_at' => 'datetime',
            'protected_from_deletion' => 'boolean',
        ];
    }



    public function isSuperAdmin(): bool
    {
        return (bool) $this->is_super_admin;
    }

    public function isAdmin(): bool
    {
        return $this->isSuperAdmin();
    }



    public function isOnline(): bool
    {
        return $this->status === 'online' &&
            $this->last_activity_at &&
            $this->last_activity_at->greaterThan(now()->subMinutes(5));
    }



    public function updateActivity(string $status = 'online'): void
    {
        $this->update([
            'status' => $status,
            'last_activity_at' => now(),
            'current_ip' => request()->ip(),
        ]);
    }



    public function delete()
    {
        if ($this->protected_from_deletion) {
            throw new \Exception(__('users.user_protected_from_deletion'));
        }

        return parent::delete();
    }



    public function sendPasswordResetNotification($token)
    {
        $this->notify(new ResetPasswordNotification($token));
    }





    public function ownedFarms()
    {
        return $this->hasMany(Farm::class, 'owner_id');
    }



    public function farms()
    {
        return $this->belongsToMany(Farm::class)
            ->withPivot('role', 'invited_at', 'accepted_at')
            ->withTimestamps();
    }



    public function currentFarm()
    {
        $farmId = session('farm_id');
        if (!$farmId) {
            return null;
        }

        return Farm::where('id', $farmId)
            ->where(function ($query) {
                $query->where('owner_id', $this->id)
                    ->orWhereHas('users', function ($q) {
                        $q->where('user_id', $this->id);
                    });
            })
            ->first();
    }



    public function getAllAccessibleFarms()
    {
        return Farm::where('owner_id', $this->id)
            ->orWhereHas('users', function ($query) {
                $query->where('user_id', $this->id);
            })
            ->get();
    }
}
