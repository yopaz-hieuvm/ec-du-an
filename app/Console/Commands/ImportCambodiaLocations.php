<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class ImportCambodiaLocations extends Command
{
    protected $signature = 'import:cambodia {--page_size=100}';

    protected $description = 'Import provinces, districts, communes, and villages from MEF datasets.';

    public function handle()
    {
        $commands = [
            'import:cambodia-provinces',
            'import:cambodia-districts',
            'import:cambodia-communes',
            // 'import:cambodia-villages',
        ];

        $options = ['--page_size' => (int) $this->option('page_size')];

        foreach ($commands as $command) {
            $this->info('Running '.$command);
            $status = $this->call($command, $options);

            if ($status !== 0) {
                $this->error($command.' failed with exit code '.$status);

                return $status;
            }
        }

        $this->info('Imported all Cambodian locations.');

        return 0;
    }
}
