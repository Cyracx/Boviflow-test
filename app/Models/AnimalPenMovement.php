<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class AnimalPenMovement extends Model
{
    use HasFactory;

    protected $fillable = [
        'animal_id',
        'corral_id',
        'entry_date',
        'exit_date',
        'reason',
        'notes',
    ];

    protected $casts = [
        'entry_date' => 'datetime',
        'exit_date' => 'datetime',
    ];

    /**
     * Get the animal for this movement
     */
    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    /**
     * Get the corral for this movement
     */
    public function corral(): BelongsTo
    {
        return $this->belongsTo(Corral::class);
    }

    /**
     * Check if animal is currently in this corral (exit_date is null)
     */
    public function getIsCurrentAttribute(): bool
    {
        return $this->exit_date === null;
    }

    /**
     * Get duration in corral (in days)
     */
    public function getDurationDaysAttribute(): ?int
    {
        if ($this->exit_date === null) {
            return $this->entry_date->diffInDays(now());
        }
        return $this->entry_date->diffInDays($this->exit_date);
    }
}
