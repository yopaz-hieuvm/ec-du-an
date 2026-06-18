<?php

namespace App\Http\Controllers\Concerns;

use App\Models\CompareList;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

trait InteractsWithCompare
{
    protected function resolveCompareList(Request $request): CompareList
    {
        $userId = $request->user()?->getAuthIdentifier();
        $token = $request->cookie('compare_token');

        $guestList = $this->findCompareListByToken($token);

        if ($userId) {
            $userList = $this->findCompareListByUserId($userId);

            if ($guestList && $guestList->id !== $userList?->id) {
                $userList = $this->mergeGuestCompareIntoUser($guestList, $userList, (int) $userId);
            }

            if (! $userList) {
                $userList = $this->createCompareList($userId);
            }

            return $userList;
        }

        return $guestList ?? $this->createCompareList(null);
    }

    protected function findCompareList(Request $request): ?CompareList
    {
        $userId = $request->user()?->getAuthIdentifier();
        $token = $request->cookie('compare_token');

        if ($userId) {
            $list = $this->findCompareListByUserId($userId);

            if ($list) {
                return $list;
            }
        }

        return $this->findCompareListByToken($token);
    }

    protected function findCompareListByUserId(?int $userId): ?CompareList
    {
        if (! $userId) {
            return null;
        }

        return CompareList::query()
            ->where('user_id', $userId)
            ->active()
            ->first();
    }

    protected function findCompareListByToken(?string $token): ?CompareList
    {
        if (! $token) {
            return null;
        }

        return CompareList::query()
            ->where('token', $token)
            ->active()
            ->first();
    }

    protected function createCompareList(?int $userId): CompareList
    {
        return CompareList::query()->create([
            'user_id' => $userId,
            'token' => (string) Str::uuid(),
            'is_active' => true,
        ]);
    }

    /**
     * Merge a guest compare list into a user's list without creating duplicates.
     */
    protected function mergeGuestCompareIntoUser(
        CompareList $guestList,
        ?CompareList $userList,
        int $userId
    ): CompareList {
        if (! $userList) {
            $guestList->forceFill(['user_id' => $userId])->save();

            return $guestList;
        }

        if ($guestList->id === $userList->id) {
            return $userList;
        }

        $guestItems = $guestList->items()->with('variant', 'product')->get();

        $this->mergeItemsIntoList($guestItems, $userList);

        $guestList->forceFill(['is_active' => false])->save();

        return $userList;
    }

    /**
     * @param  Collection<int, \App\Models\CompareItem>  $items
     */
    protected function mergeItemsIntoList(Collection $items, CompareList $targetList): void
    {
        foreach ($items as $item) {
            try {
                if ($item->product_variant_id) {
                    $variant = $item->variant ?? ProductVariant::find($item->product_variant_id);

                    if ($variant) {
                        $targetList->addVariant($variant);

                        continue;
                    }
                }

                if ($item->product_id) {
                    $product = $item->product ?? Product::find($item->product_id);

                    if ($product) {
                        $targetList->addProduct($product);
                    }
                }
            } catch (ValidationException $exception) {
                // Respect MAX_ITEMS without breaking login/merge flow.
                break;
            }
        }
    }
}
