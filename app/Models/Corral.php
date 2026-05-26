<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Helpers\NumberFormatter;
use App\Traits\FormattedNumbers;
use App\Scopes\TenantScope;

class Corral extends Model
{
    use HasFactory, FormattedNumbers;

    protected $fillable = [
        'farm_id',
        'name',
        'location',
        'description',
        'capacity',
        'type',
        'is_active',
    ];

    protected $casts = [
        'capacity' => 'integer',
        'is_active' => 'boolean',
    ];

    protected $appends = [
        'capacity_formatted',
        'current_occupancy_formatted',
        'available_capacity_formatted',
        'occupancy_percentage_formatted',
    ];

    protected static function boot(): void
    {
        parent::boot();
        static::addGlobalScope(new TenantScope());
    }



    public function farm(): BelongsTo
    {
        return $this->belongsTo(Farm::class);
    }



    public function animals(): HasMany
    {
        return $this->hasMany(Animal::class, 'current_corral_id');
    }



    public function penMovements(): HasMany
    {
        return $this->hasMany(AnimalPenMovement::class, 'corral_id');
    }



    public function getCurrentOccupancyAttribute(): int
    {
        return $this->animals()->count();
    }



    public function getAvailableCapacityAttribute(): int
    {
        return max(0, $this->capacity - $this->getCurrentOccupancyAttribute());
    }



    public function isFullAttribute(): bool
    {
        return $this->getCurrentOccupancyAttribute() >= $this->capacity;
    }



    public function getOccupancyPercentageAttribute(): float
    {
        if ($this->capacity === 0) {
            return 0;
        }
        return round(($this->getCurrentOccupancyAttribute() / $this->capacity) * 100, 2);
    }




    public function getCapacityFormattedAttribute(): string
    {
        return NumberFormatter::capacity($this->capacity);
    }

    public function getCurrentOccupancyFormattedAttribute(): string
    {
        return NumberFormatter::animalCount($this->getCurrentOccupancyAttribute());
    }

    public function getAvailableCapacityFormattedAttribute(): string
    {
        return NumberFormatter::animalCount($this->getAvailableCapacityAttribute());
    }

    public function getOccupancyPercentageFormattedAttribute(): string
    {
        return NumberFormatter::percentage($this->getOccupancyPercentageAttribute(), 1);
    }
}
