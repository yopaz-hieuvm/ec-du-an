<?php

namespace App\Services;

use App\Models\Cart;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CartResolver
{
    public function resolve(Request $request, bool $forceGuest = false, bool $forceUser = false): Cart
    {
        $cart = $this->find($request, $forceGuest, $forceUser);
        $userId = $request->user()?->getAuthIdentifier();

        if ($cart) {
            if ($userId && $cart->user_id === null) {
                $cart->forceFill(['user_id' => $userId])->save();
            }

            return $cart;
        }

        return Cart::query()->create([
            'user_id' => $userId,
            'token' => (string) Str::uuid(),
            'status' => 'open',
        ]);
    }

    public function find(Request $request, bool $forceGuest = false, bool $forceUser = false): ?Cart
    {
        $token = $request->cookie('cart_token');
        $userId = $request->user()?->getAuthIdentifier();

        if (! $forceUser && $token) {
            $query = Cart::query()
                ->where('token', $token)
                ->where('status', 'open');

            if ($forceGuest || $userId === null) {
                $query->whereNull('user_id');
            } elseif ($userId !== null) {
                $query->where('user_id', $userId);
            }

            $cart = $query->first();

            if ($cart) {
                return $cart;
            }
        }

        if (! $forceGuest && $userId) {
            return Cart::query()
                ->where('user_id', $userId)
                ->where('status', 'open')
                ->first();
        }

        return null;
    }
}
