<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Wishlist;
use Illuminate\Http\Request;

trait InteractsWithWishlist
{
    protected function resolveWishlist(Request $request): Wishlist
    {
        $userId = $request->user()?->getAuthIdentifier();
        abort_unless($userId, 401, 'Authentication required.');

        return Wishlist::query()->firstOrCreate(
            [
                'user_id' => $userId,
            ],
            [
                'is_active' => true,
            ],
        );
    }

    protected function findWishlist(Request $request): ?Wishlist
    {
        $userId = $request->user()?->getAuthIdentifier();

        if (! $userId) {
            return null;
        }

        return Wishlist::query()
            ->where('user_id', $userId)
            ->active()
            ->first();
    }
}
