<?php

namespace App\Models;

use App\Enums\AlertLevel;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class AlertNotification extends Model
{
    use HasFactory;

    protected $fillable = [
        'animal_id',
        'user_id',
        'level',
        'title',
        'message',
        'type',
        'whatsapp_sent_at',
        'push_sent_at',
        'read_at',
    ];

    protected $casts = [
        'level' => AlertLevel::class,
        'whatsapp_sent_at' => 'datetime',
        'push_sent_at' => 'datetime',
        'read_at' => 'datetime',
    ];

    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isRead(): bool
    {
        return $this->read_at !== null;
    }

    public function markAsRead(): void
    {
        $this->update(['read_at' => now()]);
    }
}
