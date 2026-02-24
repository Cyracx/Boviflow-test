<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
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
                DB::table('users')
                    ->where('id', $user->id)
                    ->update([
                        'status' => 'online',
                        'last_activity_at' => now(),
                        'current_ip' => $request->ip(),
                    ]);
            }
        }

        return $next($request);
    }
}
