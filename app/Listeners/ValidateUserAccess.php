<?php

namespace App\Listeners;

use Laravel\Fortify\Events\TwoFactorAuthenticationChallenged;
use Illuminate\Auth\Events\Authenticated;
use Illuminate\Support\Facades\Auth;

class ValidateUserAccess
{


    public function handle(Authenticated $event): void
    {

        if ($event->user && !$event->user->can_access) {

            Auth::logout();


            throw new \Symfony\Component\HttpKernel\Exception\HttpException(
                403,
                'Tu acceso aún no ha sido confirmado. Por favor, confirma el enlace enviado a tu correo electrónico.'
            );
        }
    }
}
