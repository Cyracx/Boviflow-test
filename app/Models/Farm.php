<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Builder;

class Farm extends Model
{
    use SoftDeletes;



    protected $fillable = [
        'name',
        'description',
        'owner_id',
        'status',
        'subscription_plan',
        'subscription_expires_at',
        'phone',
        'location',
        'email',
        'created_by',
        'updated_by',
    ];



    protected $casts = [
        'subscription_expires_at' => 'date',
    ];





    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }



    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withPivot('role', 'invited_at', 'accepted_at')
            ->withTimestamps();
    }



    public function corrals(): HasMany
    {
        return $this->hasMany(Corral::class);
    }



    public function animals(): HasMany
    {
        return $this->hasMany(Animal::class);
    }



    public function feedRecords(): HasMany
    {
        return $this->hasMany(FeedRecord::class);
    }



    public function healthRecords(): HasMany
    {
        return $this->hasMany(HealthRecord::class);
    }



    public function milkRecords(): HasMany
    {
        return $this->hasMany(MilkRecord::class);
    }



    public function reproductiveRecords(): HasMany
    {
        return $this->hasMany(ReproductiveRecord::class);
    }



    public function animalPenMovements(): HasMany
    {
        return $this->hasMany(AnimalPenMovement::class);
    }



    public function foodInventory(): HasMany
    {
        return $this->hasMany(FoodInventory::class);
    }



    public function medicineInventory(): HasMany
    {
        return $this->hasMany(MedicineInventory::class);
    }



    public function inventoryMovements(): HasMany
    {
        return $this->hasMany(InventoryMovement::class);
    }



    public function alerts(): HasMany
    {
        return $this->hasMany(Alert::class);
    }





    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'active');
    }



    public function scopeByOwner(Builder $query, int $userId): Builder
    {
        return $query->where('owner_id', $userId);
    }



    public function scopeAccessibleBy(Builder $query, int $userId): Builder
    {
        return $query->whereHas('users', function ($q) use ($userId) {
            $q->where('user_id', $userId);
        })->orWhere('owner_id', $userId);
    }





    public function hasUserAccess(User $user): bool
    {
        return $this->owner_id === $user->id ||
            $this->users()->where('user_id', $user->id)->exists();
    }



    public function getUserRole(User $user): ?string
    {
        if ($this->owner_id === $user->id) {
            return 'owner';
        }

        return $this->users()
            ->where('user_id', $user->id)
            ->value('role');
    }



    public function canUserManage(User $user): bool
    {
        $role = $this->getUserRole($user);
        return in_array($role, ['owner', 'manager']);
    }



    public function isSubscriptionActive(): bool
    {
        if ($this->status !== 'active') {
            return false;
        }

        if ($this->subscription_expires_at === null) {
            return true;
        }

        return $this->subscription_expires_at->isFuture();
    }
}
