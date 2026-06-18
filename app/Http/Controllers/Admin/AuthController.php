<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use PHPOpenSourceSaver\JWTAuth\Exceptions\JWTException;
use Symfony\Component\HttpFoundation\Response;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        $token = Auth::guard('admin_api')->attempt($credentials);

        if (! $token) {
            throw ValidationException::withMessages([
                'email' => [trans('auth.failed')],
            ]);
        }

        return $this->respondWithToken($token);
    }

    public function refresh(): JsonResponse
    {
        try {
            $token = Auth::guard('admin_api')->refresh();
        } catch (JWTException $exception) {
            return response()->json([
                'message' => 'Token refresh failed',
            ], Response::HTTP_UNAUTHORIZED);
        }

        return $this->respondWithToken($token);
    }

    public function me(): JsonResponse
    {
        return response()->json(Auth::guard('admin_api')->user());
    }

    public function logout(): JsonResponse
    {
        try {
            Auth::guard('admin_api')->logout();
        } catch (JWTException $exception) {
            return response()->json([
                'message' => 'Logout failed',
            ], Response::HTTP_UNAUTHORIZED);
        }

        return response()->json(['message' => 'Logout successful']);
    }

    private function respondWithToken(string $token): JsonResponse
    {
        $guard = Auth::guard('admin_api');

        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => $guard->factory()->getTTL() * 60,
        ]);
    }
}
