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

class ProcessImageThumbnail implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public function __construct(public int $uploadFileId)
    {
        $this->onQueue('image');
    }

    public function handle(): void
    {
        $uploadFile = UploadFile::query()->find($this->uploadFileId);
        if (! $uploadFile || $uploadFile->type !== 'image') {
            return;
        }

        $disk = Storage::disk('s3');

        $inputTmp = $this->tempFile('img_original_');
        $thumbTmp = $this->tempFile('img_thumb_', '.webp');
        $mediumTmp = $this->tempFile('img_medium_', '.webp');

        try {
            file_put_contents($inputTmp, $disk->get($uploadFile->original_path));

            $this->resizeToWebp($inputTmp, $thumbTmp, 320, quality: 75);
            $this->resizeToWebp($inputTmp, $mediumTmp, 1024, quality: 80);

            $paths = $this->buildProcessedPaths($uploadFile->original_path);

            $disk->put($paths['thumb'], fopen($thumbTmp, 'r'), ['ContentType' => 'image/webp']);
            $disk->put($paths['medium'], fopen($mediumTmp, 'r'), ['ContentType' => 'image/webp']);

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

    private function resizeToWebp(string $inputPath, string $outputPath, int $targetWidth, int $quality): void
    {
        [$width, $height, $type] = getimagesize($inputPath);

        $source = match ($type) {
            IMAGETYPE_JPEG => imagecreatefromjpeg($inputPath),
            IMAGETYPE_PNG => imagecreatefrompng($inputPath),
            IMAGETYPE_WEBP => imagecreatefromwebp($inputPath),
            default => null,
        };

        if (! $source) {
            throw new \RuntimeException('Unsupported image type.');
        }

        $outputWidth = min($targetWidth, $width);
        $outputHeight = (int) round($height * ($outputWidth / $width));

        $resized = imagecreatetruecolor($outputWidth, $outputHeight);
        imagealphablending($resized, false);
        imagesavealpha($resized, true);

        imagecopyresampled(
            $resized,
            $source,
            0,
            0,
            0,
            0,
            $outputWidth,
            $outputHeight,
            $width,
            $height
        );

        imagewebp($resized, $outputPath, $quality);

        imagedestroy($source);
        imagedestroy($resized);
    }

    private function buildProcessedPaths(string $originalPath): array
    {
        $baseName = pathinfo($originalPath, PATHINFO_FILENAME);
        $baseName = Str::slug($baseName) !== '' ? Str::slug($baseName) : 'image';

        $thumbPath = preg_replace(
            '#/original/[^/]+$#',
            "/processed/{$baseName}__thumb.webp",
            $originalPath
        );

        $mediumPath = preg_replace(
            '#/original/[^/]+$#',
            "/processed/{$baseName}__medium.webp",
            $originalPath
        );

        // Fallback in case the pattern did not match
        if (! $thumbPath || ! $mediumPath || $thumbPath === $originalPath) {
            $dir = trim(dirname($originalPath), '/');
            $thumbPath = "{$dir}/{$baseName}__thumb.webp";
            $mediumPath = "{$dir}/{$baseName}__medium.webp";
        }

        return [
            'thumb' => ltrim($thumbPath, '/'),
            'medium' => ltrim($mediumPath, '/'),
        ];
    }

    private function tempFile(string $prefix, string $suffix = ''): string
    {
        $path = tempnam(sys_get_temp_dir(), $prefix);
        if ($path === false) {
            throw new \RuntimeException('Unable to create a temporary file.');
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
