<?php

namespace App\Http\Middleware;

use App\Models\Farm;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AdminMiddleware
{
    public function handle(Request $request, Closure $next): mixed
    {
        $user = Auth::user();

        if (!$user) {
            abort(403, 'Acceso denegado.');
        }

        // Super admin: acceso total
        if ($user->is_super_admin) {
            return $next($request);
        }

        // Admin de granja (owner): acceso a módulos de gestión de su granja
        $farmId = session('farm_id');
        if ($farmId) {
            $farm = Farm::find($farmId);
            if ($farm && $farm->owner_id === $user->id) {
                return $next($request);
            }
        }

        abort(403, 'Acceso denegado. Se requieren permisos de administrador.');
    }
}
