<?php

namespace Database\Factories;

use App\Models\Seller;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Seller>
 */
class SellerFactory extends Factory
{
    protected $model = Seller::class;

    public function definition(): array
    {
        return [
            'email' => fake()->unique()->safeEmail(),
            'shop_name' => fake()->company(),
            'name' => fake()->name(),
            'phone' => fake()->optional()->phoneNumber(),
            'address' => fake()->address(),
            'status' => 'active',
            'description' => fake()->paragraph(),
            'description_km' => null,
            'rate' => fake()->randomFloat(2, 3, 5),
            'content' => fake()->paragraphs(3, true),
            'reviews_count' => fake()->numberBetween(0, 500),
        ];
    }
}
