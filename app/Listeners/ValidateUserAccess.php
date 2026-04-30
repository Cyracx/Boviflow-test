<?php

namespace App\Listeners;

use Laravel\Fortify\Events\TwoFactorAuthenticationChallenged;
use Illuminate\Auth\Events\Authenticated;
use Illuminate\Support\Facades\Auth;

class ValidateUserAccess
{
    /**
     * Handle the event.
     */
    public function handle(Authenticated $event): void
    {
        // Verificar que el usuario tiene acceso confirmado
        if ($event->user && !$event->user->can_access) {
            // Hacer logout inmediatamente
            Auth::logout();

            // Lanzar excepción con mensaje
            throw new \Symfony\Component\HttpKernel\Exception\HttpException(
                403,
                'Tu acceso aún no ha sido confirmado. Por favor, confirma el enlace enviado a tu correo electrónico.'
            );
        }
    }
}
