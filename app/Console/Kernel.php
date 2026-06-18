<?php

namespace App\Console;

use App\Console\Commands\ImportCambodiaCommunes;
use App\Console\Commands\ImportCambodiaDistricts;
use App\Console\Commands\ImportCambodiaLocations;
use App\Console\Commands\ImportCambodiaProvinces;
use App\Console\Commands\ImportCambodiaVillages;
use App\Console\Commands\UpdateTranslations;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    protected $commands = [
        ImportCambodiaCommunes::class,
        ImportCambodiaDistricts::class,
        ImportCambodiaLocations::class,
        ImportCambodiaProvinces::class,
        ImportCambodiaVillages::class,
        UpdateTranslations::class,
    ];

    protected function schedule(Schedule $schedule): void
    {
        //
    }

    protected function commands(): void
    {
        $this->load(__DIR__.'/Commands');

        require base_path('routes/console.php');
    }
}
