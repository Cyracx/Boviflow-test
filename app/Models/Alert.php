<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Carbon\Carbon;

class Alert extends Model
{
    use HasFactory;
    protected $fillable = [
        'animal_id',
        'user_id',
        'type',
        'title',
        'description',
        'read',
        'scheduled_at',
        'sent_at',
    ];

    protected $casts = [
        'read' => 'boolean',
        'scheduled_at' => 'datetime',
        'sent_at' => 'datetime',
    ];

    /**
     * Obtener el animal asociado a la alerta
     */
    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    /**
     * Obtener el usuario que recibe la alerta
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Marcar como leída
     */
    public function markAsRead(): void
    {
        $this->update(['read' => true]);
    }

    /**
     * Obtener alertas no leídas del usuario
     */
    public function scopeUnreadForUser($query, $userId)
    {
        return $query->where('user_id', $userId)
            ->where('read', false)
            ->orderBy('created_at', 'desc');
    }
}
