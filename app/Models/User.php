<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use App\Notifications\ResetPasswordNotification;
use App\Traits\HasFarmPermissions;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, TwoFactorAuthenticatable, HasFarmPermissions;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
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
        // current_ip NUNCA debe ser mass assignable por seguridad
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'two_factor_secret',
        'two_factor_recovery_codes',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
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

    /**
     * Verifica si el usuario es administrador.
     *
     * @return bool
     */
    public function isSuperAdmin(): bool
    {
        return (bool) $this->is_super_admin;
    }

    public function isAdmin(): bool
    {
        return $this->isSuperAdmin();
    }

    /**
     * Determina si el usuario está actualmente en línea.
     * Se considera en línea si tuvo actividad en los últimos 5 minutos.
     *
     * @return bool
     */
    public function isOnline(): bool
    {
        return $this->status === 'online' &&
            $this->last_activity_at &&
            $this->last_activity_at->greaterThan(now()->subMinutes(5));
    }

    /**
     * Actualiza el estado y la actividad del usuario.
     *
     * @return void
     */
    public function updateActivity(string $status = 'online'): void
    {
        $this->update([
            'status' => $status,
            'last_activity_at' => now(),
            'current_ip' => request()->ip(),
        ]);
    }

    /**
     * Prevenir la eliminación si el usuario está protegido.
     *
     * @return bool|null
     * @throws \Exception
     */
    public function delete()
    {
        if ($this->protected_from_deletion) {
            throw new \Exception(__('users.user_protected_from_deletion'));
        }

        return parent::delete();
    }

    /**
     * Send the password reset notification.
     *
     * @param  string  $token
     * @return void
     */
    public function sendPasswordResetNotification($token)
    {
        $this->notify(new ResetPasswordNotification($token));
    }

    // ==================== FARM RELATIONSHIPS ====================

    /**
     * Farms where this user is the owner
     */
    public function ownedFarms()
    {
        return $this->hasMany(Farm::class, 'owner_id');
    }

    /**
     * All farms this user has access to (as owner or member)
     */
    public function farms()
    {
        return $this->belongsToMany(Farm::class)
            ->withPivot('role', 'invited_at', 'accepted_at')
            ->withTimestamps();
    }

    /**
     * Get current farm from session
     */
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

    /**
     * Get all accessible farms (owned + joined)
     */
    public function getAllAccessibleFarms()
    {
        return Farm::where('owner_id', $this->id)
            ->orWhereHas('users', function ($query) {
                $query->where('user_id', $this->id);
            })
            ->get();
    }
}
