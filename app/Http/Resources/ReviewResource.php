<?php

namespace App\Http\Resources;

use App\Models\UploadFile;
use App\Support\ImageUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Carbon;

class ReviewResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $userName = $this->user?->name ?? 'Anonymous';
        $timestamp = $this->published_at ?? $this->created_at;

        return [
            'id' => $this->id,
            'name' => $userName,
            'avatar' => $this->resolveAvatarUrl(),
            'initials' => $this->resolveInitials($userName),
            'timeAgo' => $this->formatTimestamp($timestamp),
            'rating' => (int) ($this->rating ?? 0),
            'text' => $this->content ?? '',
            'images' => $this->resolveGalleryImages(),
            'video' => $this->resolveVideoUrl(),
            'videoThumbnail' => $this->resolveVideoThumbnailUrl(),
            'videoMime' => $this->resolveVideoMime(),
            'likes' => (int) ($this->like_count ?? 0),
            'variant' => $this->whenLoaded(
                'productVariant',
                fn () => $this->productVariant?->name
            ),
            'is_liked' => (bool) ($this->is_liked ?? false),
        ];
    }

    /**
     * @return array<int, string>
     */
    private function resolveGalleryImages(): array
    {
        $ids = is_array($this->gallery) ? $this->gallery : [];
        $files = $this->resolveUploadFiles($ids);

        return collect($files)
            ->map(fn (UploadFile $file) => $this->mediaUrlFromUploadFile($file))
            ->filter()
            ->values()
            ->all();
    }

    private function resolveAvatarUrl(): ?string
    {
        $avatarPath = $this->user?->profile_photo_path;

        return $avatarPath ? ImageUrl::from($avatarPath, 's3') : null;
    }

    private function resolveVideoUrl(): ?string
    {
        $videoFile = $this->resolveVideoFile();

        return $videoFile ? ImageUrl::from($videoFile->original_path, 's3') : null;
    }

    private function resolveVideoThumbnailUrl(): ?string
    {
        $videoFile = $this->resolveVideoFile();
        if (! $videoFile) {
            return null;
        }

        $thumbPath = $videoFile->processed_thumb_path
            ?: $videoFile->processed_medium_path
            ?: $videoFile->original_path;

        return $thumbPath ? ImageUrl::from($thumbPath, 's3') : null;
    }

    private function resolveVideoMime(): ?string
    {
        return $this->resolveVideoFile()?->mime;
    }

    private function resolveVideoFile(): ?UploadFile
    {
        $videoId = (int) ($this->video_id ?? 0);
        if ($videoId <= 0) {
            return null;
        }

        return $this->resolveUploadFileById($videoId);
    }

    private function resolveInitials(string $name): string
    {
        $parts = array_values(array_filter(preg_split('/\s+/', trim($name)) ?: []));

        if ($parts === []) {
            return 'NA';
        }

        if (count($parts) === 1) {
            return strtoupper(substr($parts[0], 0, 2));
        }

        return strtoupper($parts[0][0].$parts[count($parts) - 1][0]);
    }

    private function formatTimestamp($timestamp): string
    {
        if (! $timestamp) {
            return '';
        }

        $time = $timestamp instanceof Carbon ? $timestamp : Carbon::parse($timestamp);
        $recentThreshold = now()->subDay();

        if ($time->greaterThanOrEqualTo($recentThreshold)) {
            return $time->diffForHumans();
        }

        return $time->format('d M, Y - H:i');
    }

    private function mediaUrlFromUploadFile(UploadFile $file): ?string
    {
        $path = $file->processed_medium_path ?: $file->original_path;

        return ImageUrl::from($path, 's3');
    }

    /**
     * @param  array<int, int|string>  $ids
     * @return array<int, UploadFile>
     */
    private function resolveUploadFiles(array $ids): array
    {
        $ids = collect($ids)
            ->map(fn ($id) => (int) $id)
            ->filter(fn ($id) => $id > 0)
            ->unique()
            ->values()
            ->all();

        if ($ids === []) {
            return [];
        }

        $missing = array_diff($ids, array_keys(self::$uploadFileCache));

        if ($missing !== []) {
            UploadFile::query()
                ->whereIn('id', $missing)
                ->get()
                ->each(function (UploadFile $file): void {
                    self::$uploadFileCache[$file->id] = $file;
                });
        }

        return collect($ids)
            ->map(fn ($id) => self::$uploadFileCache[$id] ?? null)
            ->filter()
            ->all();
    }

    private function resolveUploadFileById(int $id): ?UploadFile
    {
        if ($id <= 0) {
            return null;
        }

        if (! array_key_exists($id, self::$uploadFileCache)) {
            $file = UploadFile::query()->find($id);
            if ($file) {
                self::$uploadFileCache[$id] = $file;
            }
        }

        return self::$uploadFileCache[$id] ?? null;
    }

    /**
     * @var array<int, UploadFile>
     */
    private static array $uploadFileCache = [];
}
