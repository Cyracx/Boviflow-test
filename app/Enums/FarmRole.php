<?php

namespace App\Enums;

enum FarmRole: string
{
    case OWNER = 'owner';
    case VETERINARIAN = 'veterinarian';
    case WORKER = 'worker';



    public function permissions(): array
    {
        return match ($this) {
            self::OWNER => [
                'animals.view',
                'animals.create',
                'animals.edit',
                'animals.delete',
                'users.view',
                'users.invite',
                'users.remove',
                'users.assign_role',
                'records.view',
                'records.create',
                'records.edit',
                'records.delete',
                'health.view',
                'health.create',
                'health.edit',
                'health.delete',
                'feed.view',
                'feed.create',
                'feed.edit',
                'feed.delete',
                'reproductive.view',
                'reproductive.create',
                'reproductive.edit',
                'reproductive.delete',
                'milk.view',
                'milk.create',
                'milk.edit',
                'milk.delete',
                'inventory.view',
                'inventory.create',
                'inventory.edit',
                'inventory.delete',
                'analytics.view',
                'reports.view',
                'reports.download',
                'settings.view',
                'settings.edit',
                'permissions.*',
            ],


            self::VETERINARIAN => [
                'animals.view',
                'health.view',
                'health.create',
                'health.edit',
                'feed.view',
                'feed.create',
                'feed.edit',
                'records.view',
                'reproductive.view',
                'reproductive.create',
                'reproductive.edit',
                'milk.view',
                'reports.view',
            ],


            self::WORKER => [
                'animals.view',
                'animals.create',
                'animals.edit',
                'feed.view',
                'feed.create',
                'records.view',
                'records.create',
            ],
        };
    }



    public function hasPermission(string $permission): bool
    {
        $permissions = $this->permissions();


        if (in_array($permission, $permissions)) {
            return true;
        }


        foreach ($permissions as $perm) {
            if (str_ends_with($perm, '.*')) {
                $prefix = substr($perm, 0, -2);
                if (str_starts_with($permission, $prefix . '.')) {
                    return true;
                }
            }
        }

        return false;
    }



    public function label(): string
    {
        return match ($this) {
            self::OWNER => 'Administrador',
            self::VETERINARIAN => 'Veterinario',
            self::WORKER => 'Trabajador',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::OWNER => 'Control total de la granja, usuarios y reportes',
            self::VETERINARIAN => 'Acceso exclusivo a registros de salud y reproducción',
            self::WORKER => 'Lectura de animales e ingreso de datos básicos',
        };
    }
}
