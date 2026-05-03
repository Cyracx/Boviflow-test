<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SpeciesParameter extends Model
{
    protected $table = 'species_parameters';

    protected $fillable = [
        'species_id',
        'birth_weight_min',
        'birth_weight_max',
        'weaning_weight_min',
        'weaning_weight_max',
        'one_year_weight_min',
        'one_year_weight_max',
        'weaning_age_min',
        'weaning_age_max',
        'gestation_days_min',
        'gestation_days_avg',
        'gestation_days_max',
        'sexual_maturity_days_min',
        'sexual_maturity_days_max',
        'daily_weight_gain_min',
        'daily_weight_gain_max',
        'supports_milking',
        'supports_wool',
        'supports_reproduction',
        'custom_fields',
    ];

    protected $casts = [
        'birth_weight_min' => 'decimal:2',
        'birth_weight_max' => 'decimal:2',
        'weaning_weight_min' => 'decimal:2',
        'weaning_weight_max' => 'decimal:2',
        'one_year_weight_min' => 'decimal:2',
        'one_year_weight_max' => 'decimal:2',
        'daily_weight_gain_min' => 'decimal:3',
        'daily_weight_gain_max' => 'decimal:3',
        'supports_milking' => 'boolean',
        'supports_wool' => 'boolean',
        'supports_reproduction' => 'boolean',
        'custom_fields' => 'json',
    ];

    // ====== RELACIONES ======

    /**
     * Especie a la que pertenecen estos parámetros
     */
    public function species(): BelongsTo
    {
        return $this->belongsTo(Species::class, 'species_id');
    }
}
