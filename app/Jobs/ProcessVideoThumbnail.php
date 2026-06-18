<?php

namespace App\Jobs;

use App\Models\UploadFile;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\Process\Exception\ProcessFailedException;
use Symfony\Component\Process\Process;

class ProcessVideoThumbnail implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public function __construct(public int $uploadFileId)
    {
        $this->onQueue('video');
    }

    public function handle(): void
    {
        $uploadFile = UploadFile::query()->find($this->uploadFileId);

        if (! $uploadFile || $uploadFile->type !== 'video') {
            return;
        }

        $disk = Storage::disk('s3');
        $inputTmp = $this->tempFile('video_input_');
        $thumbTmp = $this->tempFile('video_thumb_', '.jpg');
        $mediumTmp = $this->tempFile('video_medium_', '.jpg');

        try {
            file_put_contents($inputTmp, $disk->get($uploadFile->original_path));

            $ffmpegPath = $this->resolveFfmpegPath();
            $this->generateThumbnail($ffmpegPath, $inputTmp, $thumbTmp, 320, 75);
            $this->generateThumbnail($ffmpegPath, $inputTmp, $mediumTmp, 1024, 80);

            $paths = $this->buildProcessedPaths($uploadFile);

            $disk->put($paths['thumb'], fopen($thumbTmp, 'r'), [
                'ContentType' => 'image/jpeg',
            ]);

            $disk->put($paths['medium'], fopen($mediumTmp, 'r'), [
                'ContentType' => 'image/jpeg',
            ]);

            $uploadFile->forceFill([
                'processed_thumb_path' => $paths['thumb'],
                'processed_medium_path' => $paths['medium'],
            ])->save();
        } finally {
            @unlink($inputTmp);
            @unlink($thumbTmp);
            @unlink($mediumTmp);
        }
    }

    private function generateThumbnail(string $ffmpegPath, string $input, string $output, int $targetWidth, int $quality): void
    {
        $process = new Process([
            $ffmpegPath,
            '-y',
            '-i',
            $input,
            '-ss',
            '00:00:01',
            '-vframes',
            '1',
            '-vf',
            "scale={$targetWidth}:-1",
            '-q:v',
            (string) $this->mapQualityToQscale($quality),
            $output,
        ]);

        $process->setTimeout(60);
        $process->run();

        if (! $process->isSuccessful()) {
            throw new ProcessFailedException($process);
        }
    }

    private function resolveFfmpegPath(): string
    {
        $path = (string) config('media.ffmpeg_path', '/usr/bin/ffmpeg');

        if ($path === '' || ! is_executable($path)) {
            throw new \RuntimeException('FFmpeg binary is not executable or missing.');
        }

        return $path;
    }

    private function buildProcessedPaths(UploadFile $uploadFile): array
    {
        $baseName = pathinfo($uploadFile->original_path, PATHINFO_FILENAME);
        $baseName = Str::slug($baseName) ?: 'video';

        $thumbPath = preg_replace(
            '#/original/[^/]+$#',
            "/processed/{$baseName}__thumb.jpg",
            $uploadFile->original_path
        );

        $mediumPath = preg_replace(
            '#/original/[^/]+$#',
            "/processed/{$baseName}__medium.jpg",
            $uploadFile->original_path
        );

        if (! $thumbPath || $thumbPath === $uploadFile->original_path) {
            $dir = trim(dirname($uploadFile->original_path), '/');
            $thumbPath = "{$dir}/{$baseName}__thumb.jpg";
        }

        if (! $mediumPath || $mediumPath === $uploadFile->original_path) {
            $dir = trim(dirname($uploadFile->original_path), '/');
            $mediumPath = "{$dir}/{$baseName}__medium.jpg";
        }

        return [
            'thumb' => ltrim($thumbPath, '/'),
            'medium' => ltrim($mediumPath, '/'),
        ];
    }

    private function mapQualityToQscale(int $quality): int
    {
        return match (true) {
            $quality >= 90 => 2,
            $quality >= 80 => 3,
            $quality >= 70 => 4,
            $quality >= 60 => 5,
            default => 6,
        };
    }

    private function tempFile(string $prefix, string $suffix = ''): string
    {
        $path = tempnam(sys_get_temp_dir(), $prefix);

        if ($path === false) {
            throw new \RuntimeException('Unable to create temporary file.');
        }

        if ($suffix !== '') {
            $newPath = $path.$suffix;
            if (! rename($path, $newPath)) {
                throw new \RuntimeException('Unable to finalize temporary file path.');
            }

            return $newPath;
        }

        return $path;
    }
}
