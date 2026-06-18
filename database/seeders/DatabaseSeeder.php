<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'quanlv@yopaz.vn'],
            [
                'name' => 'Quân',
                'password' => Hash::make('quanlv@yopaz.vn'),
            ],
        );

        $this->call([
            AdminUserSeeder::class,
            ExchangeRateSeeder::class,
            BrandSeeder::class,
            PostCategorySeeder::class,
            PostSeeder::class,
            ProductCategorySeeder::class,
            SellerSeeder::class,
            ProductSeeder::class,
            SampleProductSeeder::class,
            ReviewSeeder::class,
            FeaturedProductSeeder::class,
            OrderTrackingSeeder::class,
            TestimonialSeeder::class,
            FlashSaleCampaignSeeder::class,
            FlashSaleItemSeeder::class,
            CambodiaLocationSeeder::class,
            UserAddressSeeder::class,
            AddressSeeder::class,
            NotificationSeeder::class,
            MarketingBannerSeeder::class,
        ]);
    }
}
