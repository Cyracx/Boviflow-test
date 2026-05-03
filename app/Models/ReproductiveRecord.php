<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class ReproductiveRecord extends Model
{
    use SoftDeletes;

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
