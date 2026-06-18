<?php
namespace App\Services\Shipping;
use Illuminate\Support\Facades\Http;

class ShippingLocationService
{
    public function getProvince(array $payload): array
    {
        $countryCode = $payload['countryCode'];
        $locale = $payload['locale'];

        $response = Http::withHeaders([
            'X-Api-Token' => env('VIETTEL_POST_TOKEN'),
            'X-Client-Source' => env('VIETTEL_POST_SOURCE'),
            'account' => env('VIETTEL_POST_ACCOUNT'),
            'Accept-Language' => $locale,
            'Content-Type' => 'application/json',
        ])->get(env('VIETTEL_POST_DOMAIN') . '/tms-partner/api/v1/administrativedivision/country/' . $countryCode);

        return $response->json() ?? [];
    }

    public function getLocationLevel(array $payload): array
    {
        $countryCode = $payload['countryCode'];
        $level = $payload['level'];
        $locationCode = $payload['locationCode'];
        $locale = $payload['locale'];

        $url = sprintf(
            "%s/tms-partner/api/v1/administrativedivision/country/%s/%s/%s",
            env('VIETTEL_POST_DOMAIN'),
            $countryCode,
            $level,
            $locationCode
        );

        $response = Http::withHeaders([
            'X-Api-Token' => env('VIETTEL_POST_TOKEN'),
            'X-Client-Source' => env('VIETTEL_POST_SOURCE'),
            'account' => env('VIETTEL_POST_ACCOUNT'),
            'Accept-Language' => $locale,
            'Content-Type' => 'application/json',
        ])->get($url);

        return $response->json() ?? [];
    }

    public function getPostOffice(array $payload): array
    {
        $codeLocation = $payload['codeLocation'];
        $locale = $payload['locale'];

        $url = sprintf(
            "%s/tms-partner/api/v1/department/posts?codeLocation=%s",
            env('VIETTEL_POST_DOMAIN'),
            $codeLocation,
        );

        $response = Http::withHeaders([
            'X-Api-Token' => env('VIETTEL_POST_TOKEN'),
            'X-Client-Source' => env('VIETTEL_POST_SOURCE'),
            'account' => env('VIETTEL_POST_ACCOUNT'),
            'Accept-Language' => $locale,
            'Content-Type' => 'application/json',
        ])->get($url);

        return $response->json() ?? [];
    }



}