<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AddressResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $type = $this->resolvedType();
        $address = $this->resolvedAddress();
        $city = $this->resolvedCity();
        $district = $this->resolvedDistrict();
        $precinct = $this->resolvedPrecinct();
        $country = $this->country ?? 'KH';

        return [
            'id' => $this->id,
            'name' => $this->name ?? $this->contact_name,
            'email' => $this->email,
            'phone' => $this->formattedPhone(),
            'phone_country_code' => $this->phone_country_code,
            'phone_raw' => $this->normalizedPhoneRaw(),
            'country' => $country,
            'city' => $city,
            'province_id' => $this->province_id,
            'province_code' => $this->province_code,
            'district' => $district,
            'district_id' => $this->district_id,
            'district_code' => $this->district_code,
            'precinct' => $precinct,
            'commune_id' => $this->commune_id,
            'commune_code' => $this->commune_code,
            'address' => $address,
            'full_address' => $this->full_address,
            'street' => $this->streetLine($address, $precinct, $district, $city, $country),
            'type' => $type,
            'is_default' => (bool) $this->is_default,
            'tags' => $this->tags($type),
        ];
    }

    private function formattedPhone(): ?string
    {
        $phone = $this->phone;
        $dialCode = $this->phone_country_code;

        if ($phone && $dialCode && str_starts_with(trim($phone), $dialCode)) {
            return trim($phone);
        }

        $parts = array_filter([
            $dialCode,
            $phone,
        ]);

        if ($parts === []) {
            return null;
        }

        return implode(' ', $parts);
    }

    private function normalizedPhoneRaw(): ?string
    {
        $phone = $this->phone;
        $dialCode = $this->phone_country_code;

        if (! $phone || ! $dialCode) {
            return $phone;
        }

        $trimmedPhone = trim($phone);
        $trimmedDial = trim($dialCode);

        if ($trimmedDial !== '' && str_starts_with($trimmedPhone, $trimmedDial)) {
            return trim(substr($trimmedPhone, strlen($trimmedDial)));
        }

        return $phone;
    }

    private function streetLine(
        ?string $address,
        ?string $precinct,
        ?string $district,
        ?string $city,
        ?string $country
    ): ?string {
        if ($this->full_address) {
            return $this->full_address;
        }

        if ($address && $this->addressIncludesLocation($address, [$precinct, $district, $city])) {
            return $address;
        }

        $segments = array_filter([
            $address,
            $precinct,
            $district,
            $city,
            $country === 'KH' ? 'Cambodia' : $country,
        ]);

        if ($segments === []) {
            return null;
        }

        return implode(', ', $segments);
    }

    /**
     * @param  array<int, string|null>  $segments
     */
    private function addressIncludesLocation(string $address, array $segments): bool
    {
        foreach ($segments as $segment) {
            if (! $segment) {
                continue;
            }

            if (stripos($address, $segment) !== false) {
                return true;
            }
        }

        return false;
    }

    /**
     * @return array<int, string>
     */
    private function tags(?string $type): array
    {
        $tags = [];

        if ($type) {
            $tags[] = ucfirst($type);
        }

        if ($this->is_default) {
            $tags[] = 'Default';
        }

        return $tags;
    }

    private function resolvedType(): ?string
    {
        $type = $this->type ?? $this->label ?? null;

        if (! $type) {
            return null;
        }

        return strtolower($type);
    }

    private function resolvedAddress(): ?string
    {
        return $this->address ?? $this->address_line;
    }

    private function resolvedCity(): ?string
    {
        return $this->city ?? $this->province_name;
    }

    private function resolvedDistrict(): ?string
    {
        return $this->district ?? $this->district_name;
    }

    private function resolvedPrecinct(): ?string
    {
        return $this->precinct ?? $this->commune_name;
    }
}
