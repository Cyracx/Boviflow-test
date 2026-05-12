<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;
use App\Models\Farm;

class EnsureFarmAccessible
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $farmId = $request->route('farm');

        if (!$farmId) {
            return $next($request);
        }

        $farm = Farm::find($farmId);

        if (!$farm) {
            abort(404, 'Granja no encontrada');
        }

        if (!$farm->hasUserAccess(Auth::user())) {
            abort(403, 'No tienes acceso a esta granja');
        }

        session(['farm_id' => $farm->id]);

        $request->attributes->set('farm', $farm);

        return $next($request);
    }
}
