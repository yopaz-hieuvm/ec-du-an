<?php

namespace Database\Factories;

use App\Models\CambodiaCommune;
use App\Models\CambodiaDistrict;
use App\Models\CambodiaProvince;
use Illuminate\Database\Eloquent\Factories\Factory;

class CambodiaCommuneFactory extends Factory
{
    protected $model = CambodiaCommune::class;

    public function definition(): array
    {
        return [
            'province_id' => CambodiaProvince::factory(),
            'district_id' => CambodiaDistrict::factory(),
            'province_code' => (string) $this->faker->numberBetween(1, 25),
            'district_code' => (string) $this->faker->numberBetween(100, 999),
            'commune_code' => (string) $this->faker->unique()->numberBetween(10000, 99999),
            'commune_en' => $this->faker->city(),
            'commune_kh' => $this->faker->city(),
            'row_number' => $this->faker->numberBetween(1, 100),
        ];
    }
}
