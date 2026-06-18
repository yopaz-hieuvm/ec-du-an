<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CambodiaLocationSeeder extends Seeder
{
    public function run(): void
    {
        $sqlPath = base_path('cambodia_locations.sql');

        if (! file_exists($sqlPath)) {
            $this->command->error('Cambodia location SQL dump not found at '.$sqlPath);

            return;
        }

        $sql = file_get_contents($sqlPath);
        preg_match_all('/INSERT INTO [`"]?\\w+[`"]? .*?;/is', $sql, $matches);

        foreach ($matches[0] ?? [] as $statement) {
            DB::statement($statement);
        }
    }
}
