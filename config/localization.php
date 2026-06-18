<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Default Application Locale
    |--------------------------------------------------------------------------
    |
    | This locale is used when no locale has been explicitly selected.
    |
    */
    'default' => env('APP_LOCALE', 'km-KH'),

    /*
    |--------------------------------------------------------------------------
    | Supported Locales
    |--------------------------------------------------------------------------
    |
    | A whitelist of locales that can be selected by the end-user.
    |
    */
    'supported' => [
        'km-KH',
        'en-US',
        // 'vi-VN',
        // 'zh-TW',
        // 'zh-CN',
    ],

    /*
    |--------------------------------------------------------------------------
    | Session Key
    |--------------------------------------------------------------------------
    |
    | The session key that stores the selected locale.
    |
    */
    'session_key' => 'locale',
];
