<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\AuditableTrait;

class FeedRecord extends Model
{
    use AuditableTrait;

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
