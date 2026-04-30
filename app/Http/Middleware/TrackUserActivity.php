<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class TrackUserActivity
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check()) {
            $user = Auth::user();
            if ($user) {
                // Solo actualiza la actividad del usuario cada 30 segundos para evitar queries innecesarias
                $cacheKey = "user_activity_throttle.{$user->id}";

                if (!Cache::has($cacheKey)) {
                    DB::table('users')
                        ->where('id', $user->id)
                        ->update([
                            'status' => 'online',
                            'last_activity_at' => now(),
                            'current_ip' => $request->ip(),
                        ]);

                    // Throttle para los próximos 30 segundos
                    Cache::put($cacheKey, true, 30);
                }
            }
        }

        return $next($request);
    }
}
