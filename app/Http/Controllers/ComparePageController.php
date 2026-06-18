<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\InteractsWithCompare;
use App\Http\Resources\CompareResource;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class ComparePageController extends Controller
{
    use InteractsWithCompare;

    public function __invoke(Request $request): Response
    {
        $list = $this->resolveCompareList($request);
        $list->load('items.product.seller', 'items.variant');

        $page = Inertia::render('Compare/Index', [
            'compare' => (new CompareResource($list))->resolve($request),
        ]);

        $response = $page->toResponse($request);

        if ($request->cookie('compare_token') !== $list->token) {
            $response->headers->setCookie(
                cookie(
                    name: 'compare_token',
                    value: $list->token,
                    minutes: 60 * 24 * 30,
                    path: '/',
                    domain: config('session.domain'),
                    secure: (bool) config('session.secure', false),
                    httpOnly: true,
                    raw: false,
                    sameSite: config('session.same_site', 'lax')
                )
            );
        }

        return $response;
    }
}
