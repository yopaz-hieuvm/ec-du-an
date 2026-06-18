<?php

namespace App\Http\Controllers;

use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReviewLikeController extends Controller
{
    public function toggle(Request $request, Review $review): RedirectResponse
    {
        if ($review->status !== 'published') {
            abort(404);
        }

        $user = $request->user();

        DB::transaction(function () use ($review, $user) {
            $existing = DB::table('review_likes')
                ->where('review_id', $review->id)
                ->where('user_id', $user->id);

            if ($existing->exists()) {
                $existing->delete();
            } else {
                DB::table('review_likes')->updateOrInsert(
                    [
                        'review_id' => $review->id,
                        'user_id' => $user->id,
                    ],
                    [
                        'created_at' => now(),
                    ]
                );
            }

            $likeCount = DB::table('review_likes')
                ->where('review_id', $review->id)
                ->count();

            DB::table('reviews')
                ->where('id', $review->id)
                ->update([
                    'like_count' => $likeCount,
                    'updated_at' => now(),
                ]);
        });

        return redirect()->back();
    }
}
