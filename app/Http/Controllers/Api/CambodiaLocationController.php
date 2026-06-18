<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\CambodiaLocationService;
use Illuminate\Http\JsonResponse;

class CambodiaLocationController extends Controller
{
    public function provinces(CambodiaLocationService $locations): JsonResponse
    {
        $provinces = $locations->getProvinces()->map(static function ($province) {
            return [
                'id' => data_get($province, 'id'),
                'province_code' => data_get($province, 'province_code'),
                'province_en' => data_get($province, 'province_en'),
                'province_kh' => data_get($province, 'province_kh'),
                'row_number' => data_get($province, 'row_number'),
            ];
        })->values();

        return response()->json(['data' => $provinces]);
    }

    public function districts(string $provinceCode, CambodiaLocationService $locations): JsonResponse
    {
        $districts = $locations->getDistrictsByProvinceCode($provinceCode)->map(static function ($district) {
            return [
                'id' => data_get($district, 'id'),
                'district_code' => data_get($district, 'district_code'),
                'district_en' => data_get($district, 'district_en'),
                'district_kh' => data_get($district, 'district_kh'),
                'province_code' => data_get($district, 'province_code'),
                'row_number' => data_get($district, 'row_number'),
            ];
        })->values();

        return response()->json(['data' => $districts]);
    }

    public function communes(string $districtCode, CambodiaLocationService $locations): JsonResponse
    {
        $communes = $locations->getCommunesByDistrictCode($districtCode)->map(static function ($commune) {
            return [
                'id' => data_get($commune, 'id'),
                'commune_code' => data_get($commune, 'commune_code'),
                'commune_en' => data_get($commune, 'commune_en'),
                'commune_kh' => data_get($commune, 'commune_kh'),
                'province_code' => data_get($commune, 'province_code'),
                'district_code' => data_get($commune, 'district_code'),
                'row_number' => data_get($commune, 'row_number'),
            ];
        })->values();

        return response()->json(['data' => $communes]);
    }
}
