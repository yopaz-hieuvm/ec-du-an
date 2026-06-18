<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BrandController;
use App\Http\Controllers\Api\CambodiaLocationController;
use App\Http\Controllers\Api\ProductSearchController;
use App\Http\Controllers\Api\TranslationController;
use App\Http\Controllers\Api\ShippingController;
use App\Http\Controllers\Api\ShippingLocationController;
use App\Http\Controllers\CompareController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->middleware('throttle:10,1');
    Route::get('/me', [AuthController::class, 'me']);
});

Route::prefix('compare')
    ->name('api.compare.')
    ->middleware('web')
    ->group(function () {
        Route::get('/', [CompareController::class, 'show'])->name('show');
        Route::post('/add/{variant}', [CompareController::class, 'addVariant'])->name('add');
        Route::post('/add-product/{product}', [CompareController::class, 'addProduct'])->name('add_product');
        Route::delete('/item/{item}', [CompareController::class, 'removeItem'])->name('item.remove');
    });

Route::get('/products/search', [ProductSearchController::class, 'index'])->name('api.products.search');

Route::get('/brands', [BrandController::class, 'index'])->name('api.brands.index');

Route::get('/translations/{locale}', [TranslationController::class, 'show'])
    ->where('locale', '[A-Za-z0-9\\-]+')
    ->name('api.translations.show');

Route::prefix('locations')
    ->name('api.locations.')
    ->group(function () {
        Route::get('/provinces', [CambodiaLocationController::class, 'provinces'])->name('provinces');
        Route::get('/provinces/{provinceCode}/districts', [CambodiaLocationController::class, 'districts'])->name('districts');
        Route::get('/districts/{districtCode}/communes', [CambodiaLocationController::class, 'communes'])->name('communes');
    });

Route::post('/webhook/viettelpost/shippings/status', [ShippingController::class, 'webhookStatusOrderVTP']);

Route::prefix('shippings')
    ->name('api.shippings.')
    ->group(function () {
        Route::post('/service', [ShippingController::class, 'getService'])->name('shippings.service');
        Route::post('/service-price', [ShippingController::class, 'getServicePrice'])->name('shippings.servicePrice');
        Route::post('/viettelpost/status', [ShippingController::class, 'webhookStatusOrderVTP']);
        Route::get('/location/provinces/{countryCode}', [ShippingLocationController::class, 'getProvince'])->name('provinces');
        Route::get('/location/levels/{countryCode}/{level}/{locationCode}', [ShippingLocationController::class, 'getLocationLevel']);
        Route::get('/location/post-office', [ShippingLocationController::class, 'getPostOffice']);
    });
