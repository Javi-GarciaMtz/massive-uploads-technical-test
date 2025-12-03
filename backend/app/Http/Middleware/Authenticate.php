<?php

namespace App\Http\Middleware;

use Illuminate\Auth\Middleware\Authenticate as Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class Authenticate extends Middleware
{
    /*
     * No redirigimos en APIs, splo dejamos que devuelva 401
     * Si tuvieras vistas web podrias regresar route('login') aquí
     */
    protected function redirectTo(Request $request): ?string
    {
        // * Para API nunca hay redirect, solo JSON 401
        // * Laravel usara esto para saber que no hay ruta de login
        return null;
    }

    /*
     * Qua hacer cuando el usuario NO esta autenticado
     */
    protected function unauthenticated($request, array $guards)
    {
        // * Para cualquier peticion a la API, regresamos JSON
        if ($request->is('api/*') || $request->expectsJson()) {
            abort(response()->json([
                'success' => false,
                'message' => 'No autorizado. Token inválido o ausente.',
            ], Response::HTTP_UNAUTHORIZED)); // ! 401
        }

        abort(response()->json([
            'success' => false,
            'message' => 'No autorizado.',
        ], Response::HTTP_UNAUTHORIZED));
    }
}
