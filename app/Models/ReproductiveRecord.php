<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReproductiveRecord extends Model
{
    protected $fillable = [
        'animal_id',
        'mating_date',
        'insemination_date',
        'calving_date',
        'status',
        'notes'
    ];

    protected $casts = [
        'mating_date' => 'date',
        'insemination_date' => 'date',
        'calving_date' => 'date',
    ];

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }
}
