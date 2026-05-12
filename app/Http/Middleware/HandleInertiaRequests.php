<?php

namespace App\Http\Middleware;

use App\Models\Farm;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $locale = app()->getLocale();

        $translations = Cache::remember(
            "translations.{$locale}",
            3600,
            function () use ($locale) {
                $translationsPath = resource_path("lang/{$locale}/messages.json");
                if (file_exists($translationsPath)) {
                    return json_decode(file_get_contents($translationsPath), true);
                }
                return [];
            }
        );

        // Determinar el rol del usuario en su granja activa
        $farmRole = null;
        $activeFarmId = null;
        $user = $request->user();

        if ($user) {
            if ($user->is_super_admin && !session('impersonator_id')) {
                // Super admin puro (sin impersonar): no necesita farmRole
                $farmRole = 'super_admin';
            } else {
                $farmId = session('farm_id');

                if ($farmId) {
                    $farm = Farm::find($farmId);
                    if ($farm) {
                        $activeFarmId = $farm->id;
                        if ($farm->owner_id === $user->id) {
                            $farmRole = 'owner';
                        } else {
                            $pivot = $farm->users()->where('user_id', $user->id)->first();
                            $farmRole = $pivot?->pivot?->role;
                        }
                    }
                }

                // Fallback: si no hay farm en sesión, buscar la primera granja del usuario
                if (!$farmRole) {
                    $ownedFarm = Farm::where('owner_id', $user->id)->first();
                    if ($ownedFarm) {
                        $farmRole = 'owner';
                        $activeFarmId = $ownedFarm->id;
                        session(['farm_id' => $ownedFarm->id]);
                    } else {
                        $memberFarm = $user->farms()->first();
                        if ($memberFarm) {
                            $farmRole = $memberFarm->pivot->role ?? 'worker';
                            $activeFarmId = $memberFarm->id;
                            session(['farm_id' => $memberFarm->id]);
                        }
                    }
                }
            }
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user,
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'locale' => $locale,
            'translations' => $translations,
            'farmRole' => $farmRole,
            'activeFarmId' => $activeFarmId,
            'impersonation' => session('impersonator_id') ? [
                'active' => true,
                'farm_name' => session('impersonated_farm_name'),
                'farm_id' => session('impersonated_farm_id'),
            ] : null,
        ];
    }
}
