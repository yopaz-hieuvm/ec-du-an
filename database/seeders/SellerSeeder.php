<?php

namespace Database\Seeders;

use App\Models\Seller;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;

class SellerSeeder extends Seeder
{
    /**
     * Seed the sellers table with a diverse set of storefronts.
     */
    public function run(): void
    {
        $faker = fake('en_US');

        Seller::updateOrCreate([
            'email' => 'info@metmall.km',
        ],
            [
                'shop_name' => 'Metmall',
                'name' => 'Metmall',
                'phone' => '0987654321',
                'address' => 'Real location',
                'status' => 'active',
                'description' => 'Metmall is the official curated marketplace for innovative tech and lifestyle essentials.',
                'description_km' => null,
            ]);

        foreach (range(1, 2) as $index) {
            $email = sprintf('seller%02d@metmall.test', $index);

            Seller::updateOrCreate(
                ['email' => $email],
                [
                    'shop_name' => $faker->unique()->company(),
                    'name' => $faker->name(),
                    'phone' => $faker->optional()->e164PhoneNumber(),
                    'address' => $faker->address(),
                    'status' => Arr::random(['active', 'inactive', 'active', 'active']),
                    'description' => $faker->paragraph(),
                    'description_km' => null,
                ],
            );
        }
    }
}
