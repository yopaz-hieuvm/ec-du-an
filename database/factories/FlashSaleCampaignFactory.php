<?php

namespace Database\Factories;

use App\Models\FlashSaleCampaign;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class FlashSaleCampaignFactory extends Factory
{
    protected $model = FlashSaleCampaign::class;

    private const STATUSES = ['draft', 'active', 'ended'];

    public function definition(): array
    {
        $startAt = Carbon::now()->addDays($this->faker->numberBetween(-3, 2))->startOfDay();
        $endAt = (clone $startAt)->endOfDay();

        $name = $this->faker->unique()->sentence(3);

        return [
            'name' => $name,
            'slug' => Str::slug($name).'-'.$this->faker->unique()->numerify('###'),
            'start_at' => $startAt,
            'end_at' => $endAt,
            'status' => $this->faker->randomElement(self::STATUSES),
            'background_image' => $this->faker->optional()->imageUrl(640, 480, 'commerce'),
            'side_banner' => $this->faker->optional()->imageUrl(360, 640, 'commerce'),
            'top_banner' => $this->faker->optional()->imageUrl(1280, 360, 'commerce'),
        ];
    }
}
