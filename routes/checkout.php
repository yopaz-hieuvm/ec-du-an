<?php

use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CheckoutPaymentController;
use App\Http\Controllers\DraftCheckoutController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Cart – Checkout – Payment Flow Routes
|--------------------------------------------------------------------------
| web  : render-only routes (GET, no state mutation)
| api  : JSON APIs for cart / checkout / order / payment (state mutation)
| callback : external payment callbacks (no session / no CSRF)
|--------------------------------------------------------------------------
*/

return [

    /*
    |------------------------------------------------------------------
    | WEB ROUTES – render only
    |------------------------------------------------------------------
    */
    'web' => function (): void {
        Route::get('/cart', [CartController::class, 'index'])
            ->name('cart.index');

        Route::get('/checkout', [CheckoutController::class, 'index'])
            ->name('checkout.index');

        Route::get('/checkout/payment', fn () => Inertia::render('Checkout/Payment'))
            ->name('checkout.payment');

        Route::get('/checkout/status', fn () => Inertia::render('Checkout/Status'))
            ->name('checkout.status');
    },

    /*
    |------------------------------------------------------------------
    | API ROUTES – cart
    |------------------------------------------------------------------
    */
    'api' => function (): void {

        Route::prefix('cart')
            ->name('api.cart.')
            ->middleware('web')
            ->group(function () {
                Route::get('/', [CartController::class, 'getCart'])->name('show');
                Route::post('/add/{variant}', [CartController::class, 'addToCart'])->name('add');
                Route::post('/add-product/{product}', [CartController::class, 'addProduct'])->name('add_product');
                Route::patch('/item/{item}', [CartController::class, 'updateItem'])->name('item.update');
                Route::delete('/items', [CartController::class, 'removeItems'])->name('items.remove');
                Route::delete('/item/{item}', [CartController::class, 'removeItem'])->name('item.remove');
                Route::delete('/clear', [CartController::class, 'clearCart'])->name('clear');
                Route::post('/merge', [CartController::class, 'mergeCart'])->name('merge');
            });

        /*
        |--------------------------------------------------------------
        | API ROUTES – draft checkout
        |--------------------------------------------------------------
        */
        Route::prefix('draft-checkouts')
            ->name('api.draft_checkouts.')
            ->middleware('web')
            ->group(function () {
                Route::post('/from-cart', [DraftCheckoutController::class, 'createFromCart'])->name('from_cart');
                Route::post('/buy-now', [DraftCheckoutController::class, 'createBuyNow'])->name('buy_now');
                Route::get('/{token}', [DraftCheckoutController::class, 'show'])->name('show');
                Route::delete('/{token}', [DraftCheckoutController::class, 'cancel'])->name('cancel');
            });

        /*
        |--------------------------------------------------------------
        | API ROUTES – checkout
        |--------------------------------------------------------------
        */
        Route::prefix('checkouts')
            ->name('api.checkouts.')
            ->group(function () {
                Route::get('/{checkout_number}', [CheckoutController::class, 'show'])->name('show');
                Route::post('/{checkout_number}/cancel', [CheckoutController::class, 'cancel'])->name('cancel');
            });

        /*
        |--------------------------------------------------------------
        | API ROUTES – payments (initiate)
        |--------------------------------------------------------------
        */
        Route::prefix('payments')
            ->name('api.payments.')
            ->group(function () {
                Route::post('/', [CheckoutPaymentController::class, 'store'])->name('store');
            });
    },

    /*
    |------------------------------------------------------------------
    | PAYMENT CALLBACK ROUTES – external
    |------------------------------------------------------------------
    */
    'callback' => function (): void {
        Route::post('/payments/callback', [CheckoutPaymentController::class, 'callback'])
            ->name('payments.callback');
        Route::post('/payments/callback/khqr', [CheckoutPaymentController::class, 'khqrCallback'])
            ->name('payments.callback.khqr');
    },
];
