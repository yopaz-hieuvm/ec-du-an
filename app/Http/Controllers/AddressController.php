<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddressRequest;
use App\Models\CambodiaCommune;
use App\Models\CambodiaDistrict;
use App\Models\CambodiaProvince;
use App\Models\UserAddress;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AddressController extends Controller
{
    public function store(AddressRequest $request): RedirectResponse
    {
        $userId = $request->user()->id;
        $hasExistingAddresses = UserAddress::query()->where('user_id', $userId)->exists();

        $payload = $this->resolvePayload($request, $hasExistingAddresses);
        $payload['user_id'] = $userId;

        $address = UserAddress::query()->create($payload);

        $this->syncDefaultFlag($userId, $address->id, $payload['is_default']);

        return redirect()->route('account.addresses');
    }

    public function update(AddressRequest $request, UserAddress $address): RedirectResponse
    {
        $this->ensureAuthorized($request, $address);

        $payload = $this->resolvePayload($request, true, $address);

        $address->fill($payload)->save();

        $this->syncDefaultFlag($address->user_id, $address->id, $payload['is_default']);

        return redirect()->route('account.addresses');
    }

    public function destroy(Request $request, UserAddress $address): RedirectResponse
    {
        $this->ensureAuthorized($request, $address);

        $userId = $address->user_id;
        $wasDefault = (bool) $address->is_default;

        $address->delete();

        if ($wasDefault) {
            $this->assignFallbackDefault($userId);
        }

        return redirect()->route('account.addresses');
    }

    private function ensureAuthorized(Request $request, UserAddress $address): void
    {
        if ($address->user_id !== $request->user()->id) {
            abort(403);
        }
    }

    private function resolvePayload(
        AddressRequest $request,
        bool $hasExistingAddresses,
        ?UserAddress $existingAddress = null
    ): array {
        $data = $request->validated();

        $data['country'] = $data['country'] ?? 'KH';
        $data['is_default'] = (bool) ($data['is_default'] ?? false);

        if (! $hasExistingAddresses) {
            $data['is_default'] = true;
        }

        $location = $this->resolveLocationData($data);

        return [
            'user_id' => $request->user()->id,
            'label' => $this->resolveLabel($data['type'] ?? null, $existingAddress),
            'contact_name' => $data['name'],
            'phone' => $data['phone'],
            'phone_country_code' => $data['phone_country_code'] ?? null,
            'email' => $data['email'] ?? null,
            'province_id' => $location['province_id'],
            'province_code' => $location['province_code'],
            'province_name' => $location['province_name'],
            'district_id' => $location['district_id'],
            'district_code' => $location['district_code'],
            'district_name' => $location['district_name'],
            'commune_id' => $location['commune_id'],
            'commune_code' => $location['commune_code'],
            'commune_name' => $location['commune_name'],
            'address_line' => $this->resolveAddressLine($data),
            'country' => $data['country'],
            'is_default' => $data['is_default'],
        ];
    }

    private function syncDefaultFlag(int $userId, int $addressId, bool $isDefault): void
    {
        if (! $isDefault) {
            return;
        }

        UserAddress::query()
            ->where('user_id', $userId)
            ->where('id', '!=', $addressId)
            ->update(['is_default' => false]);
    }

    private function assignFallbackDefault(int $userId): void
    {
        $nextDefault = UserAddress::query()
            ->where('user_id', $userId)
            ->orderByDesc('created_at')
            ->first();

        if (! $nextDefault) {
            return;
        }

        $nextDefault->forceFill(['is_default' => true])->save();

        UserAddress::query()
            ->where('user_id', $userId)
            ->where('id', '!=', $nextDefault->id)
            ->update(['is_default' => false]);
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function resolveLocationData(array $data): array
    {
        $province = $this->resolveProvince($data);

        if (! $province) {
            throw ValidationException::withMessages([
                'city' => 'Please select a valid province.',
            ]);
        }

        $district = $this->resolveDistrict($data, $province);

        if (! $district) {
            throw ValidationException::withMessages([
                'district' => 'Please select a valid district.',
            ]);
        }

        $commune = $this->resolveCommune($data, $district);

        if (! $commune) {
            throw ValidationException::withMessages([
                'precinct' => 'Please select a valid precinct.',
            ]);
        }

        return [
            'province_id' => $province->id,
            'province_code' => $province->province_code,
            'province_name' => $province->province_en,
            'district_id' => $district->id,
            'district_code' => $district->district_code,
            'district_name' => $district->district_en,
            'commune_id' => $commune->id,
            'commune_code' => $commune->commune_code,
            'commune_name' => $commune->commune_en,
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function resolveProvince(array $data): ?CambodiaProvince
    {
        $provinceId = (int) ($data['province_id'] ?? 0);
        $provinceName = $data['city'] ?? null;

        if ($provinceId) {
            return CambodiaProvince::query()->find($provinceId);
        }

        if (! $provinceName) {
            return null;
        }

        return CambodiaProvince::query()
            ->where('province_en', $provinceName)
            ->first();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function resolveDistrict(array $data, CambodiaProvince $province): ?CambodiaDistrict
    {
        $districtId = (int) ($data['district_id'] ?? 0);
        $districtName = $data['district'] ?? null;

        if ($districtId) {
            $district = CambodiaDistrict::query()->find($districtId);

            if ($district && (int) $district->province_id !== (int) $province->id) {
                return null;
            }

            return $district;
        }

        if (! $districtName) {
            return null;
        }

        return CambodiaDistrict::query()
            ->where('district_en', $districtName)
            ->where('province_code', $province->province_code)
            ->first();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function resolveCommune(array $data, CambodiaDistrict $district): ?CambodiaCommune
    {
        $communeId = (int) ($data['commune_id'] ?? 0);
        $communeName = $data['precinct'] ?? null;

        if ($communeId) {
            $commune = CambodiaCommune::query()->find($communeId);

            if ($commune && (int) $commune->district_id !== (int) $district->id) {
                return null;
            }

            return $commune;
        }

        if (! $communeName) {
            return null;
        }

        return CambodiaCommune::query()
            ->where('commune_en', $communeName)
            ->where('district_code', $district->district_code)
            ->first();
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function resolveAddressLine(array $data): string
    {
        $address = trim((string) ($data['address'] ?? ''));

        if ($address !== '') {
            return $address;
        }

        return trim((string) ($data['full_address'] ?? ''));
    }

    private function resolveLabel(?string $type, ?UserAddress $existingAddress): ?string
    {
        if ($type) {
            return strtoupper($type);
        }

        if ($existingAddress) {
            return $existingAddress->label;
        }

        return null;
    }
}
