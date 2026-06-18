<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\AddressController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\BestDealPageController;
use App\Http\Controllers\BrandController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\ComparePageController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\CsrfTokenController;
use App\Http\Controllers\CurrencyController;
use App\Http\Controllers\FeaturedProductsController;
use App\Http\Controllers\FlashSalePageController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\NewsController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\OrderTrackingController;
use App\Http\Controllers\ProductShowcaseController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\ReviewLikeController;
use App\Http\Controllers\SellerController;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\WishlistPageController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/compare', ComparePageController::class)->name('compare.index');
Route::get('/track-order', [OrderTrackingController::class, 'index'])->name('orders.track');
Route::get('/brand/{slug}/{id}', [BrandController::class, 'show'])->name('brands.show');
Route::get('/category/{slug}/{id}', [CatalogController::class, 'index'])->name('products.index');
Route::get('/products', [CatalogController::class, 'products'])->name('products');
Route::get('/products/featured', [FeaturedProductsController::class, 'index'])->name('products.featured');
Route::get('/flash-sale', FlashSalePageController::class)->name('flash-sale.index');
Route::get('/best-deals', BestDealPageController::class)->name('best-deals.index');
Route::get('/products/{product}/quick-view', [ProductShowcaseController::class, 'quickView'])->name('product.quick-view');
Route::get('/products/{slug}/{id}', [ProductShowcaseController::class, 'show'])->name('product.show');
Route::post('/reviews', [ReviewController::class, 'store'])
    ->middleware('auth')
    ->name('reviews.store');
Route::post('/reviews/{review}/like', [ReviewLikeController::class, 'toggle'])
    ->middleware('auth')
    ->name('reviews.like');

Route::get('/contact-us', [ContactController::class, 'index'])->name('contact.index');
Route::post('/contact-us', [ContactController::class, 'store'])->name('contact.store');
Route::get('/seller', [SellerController::class, 'index'])->name('stores.index');
Route::get('/seller/{seller}', [SellerController::class, 'show'])->name('stores.show');

Route::prefix('account')
    ->name('account.')
    ->controller(AccountController::class)
    ->group(function () {
        Route::get('/overview', 'overview')->name('overview');

        Route::middleware('auth')->group(function () {
            Route::get('/orders', 'orders')->name('orders');
            Route::patch('/orders/{order}/received', 'markOrderReceived')->name('orders.received');
            Route::get('/orders/{order}/review', 'orderReview')->name('orders.review');
            Route::get('/orders/{order}', 'orderDetails')->name('orders.show');
            Route::get('/notifications', 'notifications')->name('notifications');
            Route::post('/notifications/{notification}/read', 'markNotificationAsRead')->name('notifications.read');
            Route::post('/notifications/read-all', 'markAllNotificationsAsRead')->name('notifications.read-all');
            Route::get('/addresses', 'addresses')->name('addresses');
            Route::post('/addresses', [AddressController::class, 'store'])->name('addresses.store');
            Route::put('/addresses/{address}', [AddressController::class, 'update'])->name('addresses.update');
            Route::delete('/addresses/{address}', [AddressController::class, 'destroy'])->name('addresses.destroy');
            Route::get('/payments', 'payments')->name('payments');
            Route::get('/settings', 'settings')->name('settings');
            Route::patch('/settings', 'updateSettings')->name('settings.update');
        });
    });

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/wishlist', WishlistPageController::class)->name('wishlist.index');
});

Route::prefix('/api/wishlist')
    ->name('api.wishlist.')
    ->group(function () {
        Route::get('/', [WishlistController::class, 'show'])->name('show');
        Route::post('/add/{variant}', [WishlistController::class, 'addVariant'])->name('add');
        Route::post('/add-product/{product}', [WishlistController::class, 'addProduct'])->name('add_product');
        Route::delete('/item/{item}', [WishlistController::class, 'removeItem'])->name('item.remove');
    });

Route::prefix('/api/orders')
    ->name('api.orders.')
    ->group(function () {
        Route::post('/preview', [OrderController::class, 'preview'])->name('preview');
        Route::post('/', [OrderController::class, 'placeOrder'])->name('place');
        Route::post('/cancel-order/{id}', [OrderController::class, 'cancelOrder']);
    });

Route::prefix('/api/uploads')
    ->name('api.uploads.')
    ->middleware(['throttle:30,1'])
    ->group(function () {
        Route::post('/presign', [UploadController::class, 'presign'])->name('presign');
        Route::post('/confirm', [UploadController::class, 'confirm'])->name('confirm');
    });

Route::post('/locale', [LocaleController::class, 'update'])->name('locale.update');
Route::post('/currency', [CurrencyController::class, 'update'])->name('currency.update');
Route::get('/csrf-token', CsrfTokenController::class)->name('csrf.token');

Route::get('/health', [HealthController::class, 'health']);

Route::get('/news', [NewsController::class, 'index'])->name('news.index');
Route::get('/news/category/{slug}', [NewsController::class, 'category'])->name('news.category');
Route::get('/news/{slug}', [NewsController::class, 'show'])->name('news.show');

require __DIR__ . '/auth.php';
