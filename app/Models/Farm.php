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

    /**
     * The attributes that are mass assignable.
     *
     * @var array<string>
     */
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

    /**
     * The attributes that should be cast.
     *
     * @var array
     */
    protected $casts = [
        'subscription_expires_at' => 'date',
    ];

    // ==================== RELATIONSHIPS ====================

    /**
     * The owner of the farm (user who created it)
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * Users who have access to this farm
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class)
            ->withPivot('role', 'invited_at', 'accepted_at')
            ->withTimestamps();
    }

    /**
     * Corrals in this farm
     */
    public function corrals(): HasMany
    {
        return $this->hasMany(Corral::class);
    }

    /**
     * Animals in this farm
     */
    public function animals(): HasMany
    {
        return $this->hasMany(Animal::class);
    }

    /**
     * Feed records in this farm
     */
    public function feedRecords(): HasMany
    {
        return $this->hasMany(FeedRecord::class);
    }

    /**
     * Health records in this farm
     */
    public function healthRecords(): HasMany
    {
        return $this->hasMany(HealthRecord::class);
    }

    /**
     * Milk records in this farm
     */
    public function milkRecords(): HasMany
    {
        return $this->hasMany(MilkRecord::class);
    }

    /**
     * Reproductive records in this farm
     */
    public function reproductiveRecords(): HasMany
    {
        return $this->hasMany(ReproductiveRecord::class);
    }

    /**
     * Animal pen movements in this farm
     */
    public function animalPenMovements(): HasMany
    {
        return $this->hasMany(AnimalPenMovement::class);
    }

    /**
     * Food inventory items in this farm
     */
    public function foodInventory(): HasMany
    {
        return $this->hasMany(FoodInventory::class);
    }

    /**
     * Medicine inventory items in this farm
     */
    public function medicineInventory(): HasMany
    {
        return $this->hasMany(MedicineInventory::class);
    }

    /**
     * Inventory movements in this farm
     */
    public function inventoryMovements(): HasMany
    {
        return $this->hasMany(InventoryMovement::class);
    }

    /**
     * Alerts in this farm
     */
    public function alerts(): HasMany
    {
        return $this->hasMany(Alert::class);
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get only active farms
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope to get farms by owner
     */
    public function scopeByOwner(Builder $query, int $userId): Builder
    {
        return $query->where('owner_id', $userId);
    }

    /**
     * Scope to get farms where user has access
     */
    public function scopeAccessibleBy(Builder $query, int $userId): Builder
    {
        return $query->whereHas('users', function ($q) use ($userId) {
            $q->where('user_id', $userId);
        })->orWhere('owner_id', $userId);
    }

    // ==================== HELPER METHODS ====================

    /**
     * Check if user has access to this farm
     */
    public function hasUserAccess(User $user): bool
    {
        return $this->owner_id === $user->id ||
            $this->users()->where('user_id', $user->id)->exists();
    }

    /**
     * Get user role in this farm
     */
    public function getUserRole(User $user): ?string
    {
        if ($this->owner_id === $user->id) {
            return 'owner';
        }

        return $this->users()
            ->where('user_id', $user->id)
            ->value('role');
    }

    /**
     * Check if user can manage this farm
     */
    public function canUserManage(User $user): bool
    {
        $role = $this->getUserRole($user);
        return in_array($role, ['owner', 'manager']);
    }

    /**
     * Check if subscription is active
     */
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
