<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;

class AuthController extends Controller
{

    public function login(Request $request)
    {
        // * 1 - Validar datos de entrada
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $credentials = $request->only('email', 'password');

        // * 2 - Intentar login normal de Laravel
        if (!Auth::attempt($credentials)) {
            return response()->json([
                'message' => 'Credenciales incorrectas',
            ], 401);
        }

        /** @var \App\Models\User $user */
        $user = Auth::user();

        // * 3 - Crear token con Passport
        $tokenResult = $user->createToken('frontend-app');

        // Passport -> PersonalAccessTokenResult
        $accessToken = $tokenResult->accessToken;          // string del token
        $expiresAt   = $tokenResult->token->expires_at;    // instancia de Carbon

        return response()->json([
            'access_token' => $accessToken,
            'token_type'   => 'Bearer',
            'expires_in'   => $expiresAt->diffInSeconds(now()),
            'user'         => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                'role'  => $user->role ?? null, // admin / viewer
            ],
        ]);
    }

}
