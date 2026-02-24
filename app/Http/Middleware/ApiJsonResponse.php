<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiJsonResponse
{
    public function handle(Request $request, Closure $next): Response
    {
        // Force accept JSON for all requests
        $request->headers->set('Accept', 'application/json');
        
        $response = $next($request);

        // Ensure JSON response headers
        if ($response->headers->get('Content-Type') === null || 
            strpos($response->headers->get('Content-Type'), 'text/html') === 0) {
            $response->headers->set('Content-Type', 'application/json; charset=UTF-8');
        }

        return $response;
    }
}
