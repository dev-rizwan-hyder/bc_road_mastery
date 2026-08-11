<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnforceProvinceRestriction
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->province_id) {
            $request->attributes->set('user_province_id', $user->province_id);
        }

        return $next($request);
    }
}
