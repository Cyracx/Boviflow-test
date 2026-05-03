<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Traits\AuditableTrait;

class MedicineInventory extends Model
{
    use HasFactory, AuditableTrait;

    protected $table = 'medicine_inventory';

    protected $fillable = [
        'user_id',
        'name',
        'description',
        'type',
        'active_ingredient',
        'quantity',
        'unit',
        'unit_price',
        'total_value',
        'supplier',
        'batch_number',
        'purchase_date',
        'expiration_date',
        'status',
        'notes',
        'side_effects',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'purchase_date' => 'datetime',
        'expiration_date' => 'datetime',
        'quantity' => 'decimal:2',
        'unit_price' => 'decimal:2',
        'total_value' => 'decimal:2',
    ];

    /**
     * Relación con User (propietario)
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relación con User (creador)
     */
    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Relación con User (último editor)
     */
    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }

    /**
     * Relación con InventoryMovements
     */
    public function inventoryMovements()
    {
        return $this->hasMany(InventoryMovement::class, 'inventory_id')
            ->where('inventory_type', 'medicine');
    }

    /**
     * Calcular total_value automáticamente
     */
    protected static function booted(): void
    {
        static::saving(function ($model) {
            $model->total_value = $model->quantity * $model->unit_price;
        });

        // Eliminar movimientos de inventario relacionados antes de borrar
        static::deleting(function ($model) {
            $model->inventoryMovements()->delete();
        });
    }
}
