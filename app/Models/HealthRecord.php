<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HealthRecord extends Model
{
    protected $fillable = [
        'animal_id', 'record_date', 'type', 
        'medication_name', 'next_dose_date', 'cost', 'notes'
    ];

    protected $casts = [
        'record_date' => 'date',
        'next_dose_date' => 'date',
        'cost' => 'decimal:2',
    ];

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }
}