<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Traits\AuditableTrait;

class MilkRecord extends Model
{
    use HasFactory, SoftDeletes, AuditableTrait;

    protected $fillable = [
        'animal_id',
        'record_date',
        'quantity_liters',
        'protein_percentage',
        'fat_percentage',
        'lactose_percentage',
        'lactation_day',
        'lactation_cycle',
        'quality_score',
        'notes',
    ];

    protected $casts = [
        'record_date' => 'date',
        'quantity_liters' => 'decimal:2',
        'protein_percentage' => 'decimal:2',
        'fat_percentage' => 'decimal:2',
        'lactose_percentage' => 'decimal:2',
        'quality_score' => 'decimal:2',
    ];

    /**
     * Relación: Un MilkRecord pertenece a un Animal
     */
    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    /**
     * Obtener el resumen de lactancia para este registro
     */
    public function lactationSummary()
    {
        return MilkLactationSummary::where('animal_id', $this->animal_id)
            ->where('lactation_cycle', $this->lactation_cycle)
            ->first();
    }
}
