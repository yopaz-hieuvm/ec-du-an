<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Base Currency
    |--------------------------------------------------------------------------
    |
    | Monetary amounts are stored in this currency when persisted.
    |
    */
    'base' => env('CURRENCY_BASE', 'USD'),

    /*
    |--------------------------------------------------------------------------
    | Default Currency
    |--------------------------------------------------------------------------
    |
    | Currency used when no explicit preference is provided.
    |
    */
    'default' => env('CURRENCY_DEFAULT', 'USD'),

    /*
    |--------------------------------------------------------------------------
    | Supported Currencies
    |--------------------------------------------------------------------------
    |
    | Whitelist of currency codes available for selection.
    |
    */
    'supported' => [
        'KHR',
        'USD',
    ],
];
