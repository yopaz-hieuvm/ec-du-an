<?php

namespace Database\Factories;

use App\Models\CambodiaProvince;
use Illuminate\Database\Eloquent\Factories\Factory;

class CambodiaProvinceFactory extends Factory
{
    protected $model = CambodiaProvince::class;

    public function definition(): array
    {
        return [
            'province_code' => $this->faker->unique()->numberBetween(1, 25),
            'province_en' => $this->faker->city(),
            'province_kh' => $this->faker->city(),
            'row_number' => $this->faker->numberBetween(1, 100),
        ];
    }
}
