<?php

namespace Database\Seeders;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AddressSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->find(1);

        if (! $user) {
            return;
        }

        $now = Carbon::now();

        $addresses = [
            [
                'user_id' => $user->id,
                'name' => 'Alex Carter',
                'email' => 'alex.carter@example.com',
                'phone' => '023 444 5643',
                'phone_country_code' => '+855',
                'country' => 'KH',
                'city' => 'Phnom Penh',
                'district' => 'Chamkar Mon',
                'precinct' => 'Tonle Bassac',
                'address' => 'House 12, Street 246',
                'full_address' => 'House 12, Street 246, Tonle Bassac, Chamkar Mon, Phnom Penh, Cambodia',
                'type' => 'home',
                'is_default' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'user_id' => $user->id,
                'name' => 'Office Reception',
                'email' => 'office.reception@example.com',
                'phone' => '023 566 7788',
                'phone_country_code' => '+855',
                'country' => 'KH',
                'city' => 'Phnom Penh',
                'district' => 'Daun Penh',
                'precinct' => 'Wat Phnom',
                'address' => 'Floor 7, Exchange Square',
                'full_address' => 'Floor 7, Exchange Square, 19-20 Street 106, Wat Phnom, Daun Penh, Phnom Penh, Cambodia',
                'type' => 'office',
                'is_default' => false,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ];

        DB::table('addresses')->upsert(
            $addresses,
            ['user_id', 'type'],
            [
                'name',
                'email',
                'phone',
                'phone_country_code',
                'country',
                'city',
                'district',
                'precinct',
                'address',
                'full_address',
                'is_default',
                'updated_at',
            ]
        );
    }
}
