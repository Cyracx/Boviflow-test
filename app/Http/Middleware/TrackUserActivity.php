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


    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::check()) {
            $user = Auth::user();
            if ($user) {

                $cacheKey = "user_activity_throttle.{$user->id}";

                if (!Cache::has($cacheKey)) {
                    DB::table('users')
                        ->where('id', $user->id)
                        ->update([
                            'status' => 'online',
                            'last_activity_at' => now(),
                            'current_ip' => $request->ip(),
                        ]);


                    Cache::put($cacheKey, true, 30);
                }
            }
        }

        return $next($request);
    }
}
