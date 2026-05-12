<?php

namespace App\Providers;

use App\Models\User;
use App\Policies\UserPolicy;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Illuminate\Auth\Events\Authenticated;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Session;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (config('app.env') === 'production') {
            URL::forceScheme('https');
        }

        // Registrar namespace para vistas de email
        View::addNamespace('mail', resource_path('views/mail'));

        // Validar acceso de usuario al autenticarse
        Event::listen(Authenticated::class, function (Authenticated $event) {
            if ($event->user && !$event->user->can_access) {
                \Illuminate\Support\Facades\Auth::logout();
                \Illuminate\Support\Facades\Session::invalidate();
                \Illuminate\Support\Facades\Session::regenerateToken();

                throw new \Symfony\Component\HttpKernel\Exception\HttpException(
                    403,
                    'Tu acceso aún no ha sido confirmado. Por favor, confirma el enlace enviado a tu correo electrónico.'
                );
            }
        });

        $this->registerPolicies();
        $this->configureDefaults();
    }

    /**
     * Register authorization policies.
     */
    protected function registerPolicies(): void
    {
        Gate::policy(User::class, UserPolicy::class);
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(
            fn(): ?Password => app()->isProduction()
                ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
                : null
        );
    }
}
