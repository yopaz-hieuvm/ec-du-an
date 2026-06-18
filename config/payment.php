<?php

return [
    'supported' => ['cod', 'khqr', 'emoney'],

    'default' => 'cod',

    'timeout' => env('PAYMENT_TIMEOUT', 300),

    'providers' => [
        'viettel_emoney' => [
            'name' => 'Viettel Emoney Payment Gateway',
            'api_url' => env('VIETTEL_EMONEY_API_URL', 'https://emoney.viettel.com.kh/api'),
            'public_key' => env('VIETTEL_EMONEY_PUBLIC_KEY'),
            'secret_key' => env('VIETTEL_EMONEY_SECRET_KEY', base_path('config/khqr/private.pem')),
        ],
    ],

    'khqr' => [
        'provider' => 'viettel_emoney',
        'endpoint' => env('KHQR_ENDPOINT', 'https://payment.emoney.com.kh:8301'),
        'token' => env('KHQR_TOKEN', '94b0908f8b77772dab8df96c269b7b2133069cf6e4525ae06bd634ddc7c771f3'),
        'currency' => 'USD',
    ],

    'emoney' => [
        'provider' => 'viettel_emoney',
    ],
];
