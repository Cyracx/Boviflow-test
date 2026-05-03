<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Helpers\NumberFormatter;
use App\Traits\FormattedNumbers;
use App\Traits\AuditableTrait;
use Illuminate\Support\Facades\Cache;

class HealthRecord extends Model
{
    use HasFactory, FormattedNumbers, AuditableTrait, SoftDeletes;

    protected static function boot()
    {
        parent::boot();

        // Limpiar caché cuando se crea/actualiza/elimina un registro de salud
        static::created(function ($healthRecord) {
            self::clearAnimalCache($healthRecord->animal_id);
        });

        static::updated(function ($healthRecord) {
            self::clearAnimalCache($healthRecord->animal_id);
        });

        static::deleted(function ($healthRecord) {
            self::clearAnimalCache($healthRecord->animal_id);
        });
    }

    /**
     * Limpiar caché del animal y promedios de especie
     */
    private static function clearAnimalCache($animalId)
    {
        $animal = Animal::find($animalId);
        if ($animal) {
            // Limpiar caché de promedios de especie
            Cache::forget('species_avg_health_cost_' . ($animal->species_id ?? 'null'));
            Cache::forget('species_avg_daily_gain_' . ($animal->species_id ?? 'null'));
        }
    }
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
