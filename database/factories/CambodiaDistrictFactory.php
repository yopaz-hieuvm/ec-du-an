<?php

namespace Database\Factories;

use App\Models\CambodiaDistrict;
use App\Models\CambodiaProvince;
use Illuminate\Database\Eloquent\Factories\Factory;

class CambodiaDistrictFactory extends Factory
{
    protected $model = CambodiaDistrict::class;

    public function definition(): array
    {
        return [
            'province_id' => CambodiaProvince::factory(),
            'province_code' => (string) $this->faker->numberBetween(1, 25),
            'district_code' => (string) $this->faker->unique()->numberBetween(100, 999),
            'district_en' => $this->faker->city(),
            'district_kh' => $this->faker->city(),
            'row_number' => $this->faker->numberBetween(1, 100),
        ];
    }
}
