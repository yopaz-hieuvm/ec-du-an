<?php

namespace App\Services;

use App\Models\CambodiaCommune;
use App\Models\CambodiaDistrict;
use App\Models\CambodiaProvince;
use Illuminate\Support\Collection;

class CambodiaLocationService
{
    public function getProvinces(): Collection
    {
        return CambodiaProvince::query()
            ->orderBy('row_number')
            ->get(['id', 'province_code', 'province_en', 'province_kh', 'row_number']);
    }

    public function getDistrictsByProvinceCode(string $provinceCode): Collection
    {
        return CambodiaDistrict::query()
            ->where('province_code', $provinceCode)
            ->orderBy('row_number')
            ->get(['id', 'district_code', 'district_en', 'district_kh', 'province_code', 'row_number']);
    }

    public function getCommunesByDistrictCode(string $districtCode): Collection
    {
        return CambodiaCommune::query()
            ->where('district_code', $districtCode)
            ->orderBy('row_number')
            ->get([
                'id',
                'commune_code',
                'commune_en',
                'commune_kh',
                'province_code',
                'district_code',
                'row_number',
            ]);
    }
}
