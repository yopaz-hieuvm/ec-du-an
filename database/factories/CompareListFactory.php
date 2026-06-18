<?php

namespace Database\Factories;

use App\Models\CompareList;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<CompareList>
 */
class CompareListFactory extends Factory
{
    protected $model = CompareList::class;

    public function definition(): array
    {
        return [
            'token' => (string) Str::uuid(),
            'is_active' => true,
        ];
    }
}
