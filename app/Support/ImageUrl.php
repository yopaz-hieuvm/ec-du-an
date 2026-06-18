<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;

class ImageUrl
{
    /**
     * Convert a stored image path into a public URL.
     */
    public static function from(?string $path, ?string $disk = null, ?string $fallback = null): ?string
    {
        if (empty($path)) {
            return $fallback;
        }

        if (filter_var($path, FILTER_VALIDATE_URL)) {
            return $path;
        }

        $disk = $disk ?: config('filesystems.default');

        return Storage::disk($disk)->url($path);
    }

    /**
     * Convert a collection of image paths into public URLs.
     *
     * @param  iterable<null|string>  $paths
     * @return array<int, string>
     */
    public static function many(iterable $paths, ?string $disk = null): array
    {
        return collect($paths)
            ->filter()
            ->map(fn ($path) => self::from($path, $disk))
            ->filter()
            ->unique()
            ->values()
            ->all();
    }
}
