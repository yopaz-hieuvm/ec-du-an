<?php
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class WarehouseSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('warehouses')->insert([
            [
                'seller_id' => 1,
                'name' => 'warehouses 1',
                'location' => '
                    {
                        "province_id": "762051",
                        "province_code": "BAN",
                        "province_name": "762051",
                        "district_id": "763301",
                        "district_code": "108",
                        "district_name": "763301",
                        "commune_id": "772801",
                        "commune_code": "010801",
                        "commune_name": "772801"
                    }
                ',
                'address' => 'Hoàn Kiếm, Hà Nội',
                'created_at' => now(),
                'updated_at' => now(),
            ]
        ]);
    }
}