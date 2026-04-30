<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MilkLactationSummary extends Model
{
    use HasFactory;

    protected $fillable = [
        'animal_id',
        'lactation_cycle',
        'start_date',
        'end_date',
        'total_days',
        'total_liters',
        'avg_daily_production',
        'avg_protein',
        'avg_fat',
        'avg_lactose',
        'avg_quality_score',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'total_liters' => 'decimal:2',
        'avg_daily_production' => 'decimal:2',
        'avg_protein' => 'decimal:2',
        'avg_fat' => 'decimal:2',
        'avg_lactose' => 'decimal:2',
        'avg_quality_score' => 'decimal:2',
    ];

    /**
     * Relación: Un resumen pertenece a un Animal
     */
    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    /**
     * Relación: Un resumen tiene muchos registros de leche
     */
    public function milkRecords(): HasMany
    {
        return $this->hasMany(MilkRecord::class, 'animal_id', 'animal_id')
            ->where('lactation_cycle', $this->lactation_cycle);
    }

    /**
     * Determinar si la lactancia sigue activa
     */
    public function isActive(): bool
    {
        return $this->end_date === null;
    }
}
