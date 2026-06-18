<!DOCTYPE html>
<html lang="{{ str_replace("_", "-", app()->getLocale()) }}">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no" />

        <title inertia>{{ config("app.name", "Laravel") }}</title>

        @php
            $meta = $page["props"]["meta"] ?? null;
        @endphp

        @if ($meta)
            <meta name="description" content="{{ $meta["description"] ?? "" }}" />
            <meta property="og:title" content="{{ $meta["title"] ?? "" }}" />
            <meta property="og:description" content="{{ $meta["description"] ?? "" }}" />
            <meta property="og:image" content="{{ $meta["image"] ?? "" }}" />
            <meta property="og:type" content="website" />
            <meta property="og:url" content="{{ url()->current() }}" />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content="{{ $meta["title"] ?? "" }}" />
            <meta name="twitter:description" content="{{ $meta["description"] ?? "" }}" />
            <meta name="twitter:image" content="{{ $meta["image"] ?? "" }}" />
        @endif

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net" />
        <link
            href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap"
            rel="stylesheet"
        />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(["resources/js/app.jsx", "resources/js/Pages/{$page["component"]}.jsx"])
        @inertiaHead
        <meta name="csrf-token" content="{{ csrf_token() }}" />
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
