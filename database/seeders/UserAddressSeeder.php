<?php

namespace Database\Seeders;

use App\Models\CambodiaCommune;
use App\Models\User;
use App\Models\UserAddress;
use Illuminate\Database\Seeder;

class UserAddressSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->first();

        if (! $user) {
            return;
        }

        $communeQuery = CambodiaCommune::query()
            ->with(['district', 'province'])
            ->whereHas('district')
            ->whereHas('province');

        $firstCommune = (clone $communeQuery)
            ->orderBy('id')
            ->first();

        if (! $firstCommune || ! $firstCommune->district || ! $firstCommune->province) {
            return;
        }

        $randomCommune = (clone $communeQuery)
            ->where('id', '!=', $firstCommune->id)
            ->inRandomOrder()
            ->first();

        if (! $randomCommune || ! $randomCommune->district || ! $randomCommune->province) {
            $randomCommune = $firstCommune;
        }

        $addresses = [
            $this->buildAddressPayload($user, 'HOME', '+855 32 444 5643', $firstCommune, true),
            $this->buildAddressPayload($user, 'OFFICE', '+855 23 244 5643', $randomCommune, false),
        ];

        foreach ($addresses as $data) {
            UserAddress::query()->updateOrCreate(
                [
                    'user_id' => $user->id,
                    'label' => $data['label'],
                ],
                $data
            );
        }

        $default = UserAddress::query()
            ->where('user_id', $user->id)
            ->where('is_default', true)
            ->orderByDesc('updated_at')
            ->first();

        if ($default) {
            UserAddress::query()
                ->where('user_id', $user->id)
                ->where('id', '!=', $default->id)
                ->update(['is_default' => false]);
        }
    }

    private function buildAddressPayload(
        User $user,
        string $label,
        string $phone,
        CambodiaCommune $commune,
        bool $isDefault
    ): array {
        $district = $commune->district;
        $province = $commune->province;

        return [
            'user_id' => $user->id,
            'label' => $label,
            'contact_name' => $label === 'HOME' ? 'Madalynn Gerlach' : 'Sokunthy Chea',
            'phone' => $phone,
            'phone_country_code' => '+855',
            'email' => $label === 'HOME' ? $user->email : 'sokunthy.chea@example.com',
            'province_id' => $province->id,
            'province_code' => $province->province_code,
            'province_name' => $province->province_en,
            'district_id' => $district->id,
            'district_code' => $district->district_code,
            'district_name' => $district->district_en,
            'commune_id' => $commune->id,
            'commune_code' => $commune->commune_code,
            'commune_name' => $commune->commune_en,
            'address_line' => $this->formatAddressLine($commune, $label),
            'country' => 'KH',
            'is_default' => $isDefault,
        ];
    }

    private function formatAddressLine(CambodiaCommune $commune, string $label): string
    {
        $district = $commune->district->district_en ?? 'Unknown District';
        $province = $commune->province->province_en ?? 'Cambodia';

        return sprintf(
            '%s • %s, %s, %s',
            $label === 'HOME' ? 'Home Residence' : 'Office Suite',
            $commune->commune_en,
            $district,
            $province
        );
    }
}
