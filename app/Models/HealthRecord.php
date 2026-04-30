<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Helpers\NumberFormatter;
use App\Traits\FormattedNumbers;
use App\Traits\AuditableTrait;

class HealthRecord extends Model
{
    use HasFactory, FormattedNumbers, AuditableTrait;
    protected $fillable = [
        'animal_id',
        'record_date',
        'type',
        'medication_name',
        'next_dose_date',
        'cost',
        'notes',
        'attended_by_user_id',
        'symptoms',
        'diagnosis',
        'treatment_plan',
        'severity'
    ];

    protected $casts = [
        'record_date' => 'date',
        'next_dose_date' => 'date',
        'cost' => 'decimal:2',
        'symptoms' => 'array',
        'severity' => 'integer',
    ];

    protected $appends = [
        'cost_formatted',
    ];

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    public function attendedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'attended_by_user_id');
    }

    public function getCostFormattedAttribute(): string
    {
        return NumberFormatter::currency($this->cost, 2);
    }
}
