<!DOCTYPE html>
<html lang="{{ str_replace("_", "-", app()->getLocale()) }}">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no" />

        <title inertia>{{ config("app.name", "Laravel") }}</title>

        @php
            $meta = $page["props"]["meta"] ?? null;
            $lcpImageUrl = $page["props"]["heroBanner"]["items"][0]["image_url"] ?? null;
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

        @if ($lcpImageUrl)
            <link rel="preload" as="image" href="{{ $lcpImageUrl }}" fetchpriority="high" />
        @endif

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            rel="preload"
            as="style"
            href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap"
            onload="this.onload=null;this.rel='stylesheet'"
        />
        <noscript>
            <link
                rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap"
            />
        </noscript>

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
