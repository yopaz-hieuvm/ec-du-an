<?php

namespace Tests\Feature\Api;

use App\Services\CambodiaLocationService;
use Tests\TestCase;

class CambodiaLocationControllerTest extends TestCase
{
    public function test_provinces_endpoint_returns_data_shape(): void
    {
        $service = \Mockery::mock(CambodiaLocationService::class);
        $service->shouldReceive('getProvinces')->once()->andReturn(collect([
            (object) [
                'province_code' => '01',
                'province_en' => 'Phnom Penh',
                'province_kh' => 'ភ្នំពេញ',
                'row_number' => 1,
            ],
        ]));

        $this->app->instance(CambodiaLocationService::class, $service);

        $this->getJson(route('api.locations.provinces'))
            ->assertOk()
            ->assertJsonPath('data.0.province_code', '01')
            ->assertJsonPath('data.0.province_en', 'Phnom Penh');
    }

    public function test_districts_endpoint_passes_province_code(): void
    {
        $service = \Mockery::mock(CambodiaLocationService::class);
        $service->shouldReceive('getDistrictsByProvinceCode')
            ->once()
            ->with('01')
            ->andReturn(collect([
                (object) [
                    'district_code' => '0101',
                    'district_en' => 'Chamkar Mon',
                    'district_kh' => 'ចំការមន',
                    'province_code' => '01',
                    'row_number' => 1,
                ],
            ]));

        $this->app->instance(CambodiaLocationService::class, $service);

        $this->getJson(route('api.locations.districts', ['provinceCode' => '01']))
            ->assertOk()
            ->assertJsonPath('data.0.district_code', '0101')
            ->assertJsonPath('data.0.province_code', '01');
    }

    public function test_communes_endpoint_passes_district_code(): void
    {
        $service = \Mockery::mock(CambodiaLocationService::class);
        $service->shouldReceive('getCommunesByDistrictCode')
            ->once()
            ->with('0101')
            ->andReturn(collect([
                (object) [
                    'commune_code' => '010101',
                    'commune_en' => 'Tonle Bassac',
                    'commune_kh' => 'ទន្លេបាសាក់',
                    'province_code' => '01',
                    'district_code' => '0101',
                    'row_number' => 1,
                ],
            ]));

        $this->app->instance(CambodiaLocationService::class, $service);

        $this->getJson(route('api.locations.communes', ['districtCode' => '0101']))
            ->assertOk()
            ->assertJsonPath('data.0.commune_code', '010101')
            ->assertJsonPath('data.0.district_code', '0101');
    }

    protected function tearDown(): void
    {
        \Mockery::close();
        parent::tearDown();
    }
}
