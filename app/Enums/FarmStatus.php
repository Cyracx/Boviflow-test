<?php

namespace App\Enums;

enum FarmStatus: string
{
    case ACTIVE = 'active';
    case TRIAL = 'trial';
    case SUSPENDED = 'suspended';

    public function label(): string
    {
        return match ($this) {
            self::ACTIVE => 'Activa',
            self::TRIAL => 'Prueba',
            self::SUSPENDED => 'Suspendida',
        };
    }

    public function canTransitionTo(self $newStatus): bool
    {
        if ($this === $newStatus) {
            return false;
        }

        return in_array($newStatus, match ($this) {
            self::ACTIVE    => [self::TRIAL, self::SUSPENDED],
            self::TRIAL     => [self::ACTIVE, self::SUSPENDED],
            self::SUSPENDED => [self::ACTIVE, self::TRIAL],
        }, true);
    }

    public static function transitionReason(self $from, self $to): string
    {
        if ($from === self::ACTIVE && $to === self::SUSPENDED) {
            return 'Granja suspendida por incumplimiento';
        }
        if ($from === self::TRIAL && $to === self::ACTIVE) {
            return 'Granja activada: pago completado';
        }
        if ($from === self::SUSPENDED && $to === self::ACTIVE) {
            return 'Granja reactivada';
        }
        return sprintf('Estado cambiado de %s a %s', $from->value, $to->value);
    }
}
