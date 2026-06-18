<?php

namespace Database\Seeders;

use App\Models\AdminUser;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        AdminUser::firstOrCreate(
            ['email' => 'quanlv@yopaz.vn'],
            [
                'name' => 'Quan LV',
                'password' => Hash::make('quanlv@yopaz.vn'),
            ],
        );
    }
}
