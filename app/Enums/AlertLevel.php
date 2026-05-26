<?php

namespace App\Enums;

enum AlertLevel: string
{
    case CRITICAL = 'critical';
    case HIGH = 'high';
    case MEDIUM = 'medium';
    case LOW = 'low';

    public function label(): string
    {
        return match ($this) {
            self::CRITICAL => 'Crítica',
            self::HIGH => 'Alta',
            self::MEDIUM => 'Media',
            self::LOW => 'Baja',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::CRITICAL => 'red',
            self::HIGH => 'orange',
            self::MEDIUM => 'yellow',
            self::LOW => 'blue',
        };
    }

    public function shouldSendWhatsApp(): bool
    {
        return $this === self::CRITICAL;
    }

    public function shouldSendPush(): bool
    {
        return $this !== self::LOW;
    }
}
