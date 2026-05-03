<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\AuditableTrait;
use Illuminate\Support\Facades\Cache;

class FeedRecord extends Model
{
    use AuditableTrait, SoftDeletes;

    protected static function boot()
    {
        parent::boot();

        // Limpiar caché cuando se crea/actualiza/elimina un registro de alimentación
        static::created(function ($feedRecord) {
            self::clearAnimalCache($feedRecord->animal_id);
        });

        static::updated(function ($feedRecord) {
            self::clearAnimalCache($feedRecord->animal_id);
        });

        static::deleted(function ($feedRecord) {
            self::clearAnimalCache($feedRecord->animal_id);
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
        'feed_type',
        'quantity_kg',
        'cost',
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    protected $casts = [
        'record_date' => 'date',
        'quantity_kg' => 'decimal:2',
        'cost' => 'decimal:2',
    ];

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }
}
