<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Testimonial>
 */
class TestimonialFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $faker = fake('en_US');

        return [
            'name' => $faker->name(),
            'image_url' => sprintf('testimonials/testimonial-%d.png', $faker->numberBetween(1, 6)),
            'content' => $faker->paragraph(),
            'rating' => $faker->numberBetween(3, 5),
            'language' => $faker->randomElement(['en-US', 'km-KH']),
            'sort_order' => $faker->numberBetween(1, 100),
        ];
    }
}
