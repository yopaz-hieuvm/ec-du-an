<?php

use App\Services\Shipping\FakeCarrierAdapter;
use App\Services\Shipping\ViettelPostAdapter;

return [
    'provider' => env('SHIPPING_PROVIDER', 'fake'),

    'providers' => [
        'fake' => FakeCarrierAdapter::class,
        'viettelpost' => ViettelPostAdapter::class,
    ],

    'viettelpost' => [
        'token' => env('VIETTELPOST_TOKEN', ''),
    ],
];
