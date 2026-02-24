<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Carbon\Carbon;

class Alert extends Model
{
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
    public static function unreadForUser($userId)
    {
        return self::where('user_id', $userId)
            ->where('read', false)
            ->orderBy('created_at', 'desc')
            ->get();
    }
}
