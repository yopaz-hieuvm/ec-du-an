<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessImageThumbnail;
use App\Jobs\ProcessVideoThumbnail;
use App\Models\UploadFile;
use Aws\Exception\AwsException;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class UploadController extends Controller
{
    private const CONTEXT_REVIEW = 'review';

    private const CONTEXT_AVATAR = 'avatar';

    private const CONTEXT_ORDER = 'order';

    private const CONTEXT_CONTACT = 'contact';

    private const ALLOWED_MIMES = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'video/mp4',
        'video/quicktime',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    private const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

    private const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

    private const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

    public function presign(Request $request)
    {
        $validated = $request->validate([
            'context' => [
                'sometimes',
                'string',
                Rule::in([
                    self::CONTEXT_REVIEW,
                    self::CONTEXT_AVATAR,
                    self::CONTEXT_ORDER,
                    self::CONTEXT_CONTACT,
                ]),
            ],
            'review_id' => [
                'required_unless:context,'.self::CONTEXT_AVATAR.','.self::CONTEXT_ORDER.','.self::CONTEXT_CONTACT,
                'integer',
                'exists:products,id',
            ],
            'order_id' => ['required_if:context,'.self::CONTEXT_ORDER, 'integer', 'min:1'],
            'contact_id' => ['required_if:context,'.self::CONTEXT_CONTACT, 'integer', 'min:1'],
            'name' => ['required', 'string', 'max:255'],
            'mime' => ['required', 'string', Rule::in(self::ALLOWED_MIMES)],
            'size' => [
                'required',
                'integer',
                'min:1',
                function (string $attribute, mixed $value, \Closure $fail) use ($request) {
                    $mime = (string) $request->input('mime', '');
                    $type = $this->resolveTypeFromMime($mime);
                    $maxBytes = match ($type) {
                        'video' => self::MAX_VIDEO_BYTES,
                        'document' => self::MAX_DOCUMENT_BYTES,
                        default => self::MAX_IMAGE_BYTES,
                    };

                    if ((int) $value > $maxBytes) {
                        $fail("The {$attribute} must not be greater than {$maxBytes} bytes.");
                    }
                },
            ],
        ]);

        $context = (string) ($validated['context'] ?? self::CONTEXT_REVIEW);
        $mime = (string) $validated['mime'];

        $requiresAuth = in_array($context, [self::CONTEXT_REVIEW, self::CONTEXT_AVATAR, self::CONTEXT_ORDER], true);
        if ($requiresAuth && ! $request->user()) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        if ($context === self::CONTEXT_AVATAR && ! Str::startsWith($mime, 'image/')) {
            return response()->json(['message' => 'Avatar must be an image.'], 422);
        }

        $filename = $this->makeSafeFilename(
            originalName: (string) $validated['name'],
            mime: $mime,
        );

        $path = match ($context) {
            self::CONTEXT_AVATAR => $this->avatarOriginalPath((int) $request->user()->id, $filename),
            self::CONTEXT_ORDER => $this->orderOriginalPath((int) $validated['order_id'], $filename),
            self::CONTEXT_CONTACT => $this->contactOriginalPath((int) $validated['contact_id'], $filename),
            default => $this->reviewOriginalPath((int) $validated['review_id'], $filename),
        };

        $disk = Storage::disk('s3');
        $client = $disk->getClient();
        $bucket = (string) config('filesystems.disks.s3.bucket');

        $expiresAt = now()->addMinutes(10);

        $command = $client->getCommand('PutObject', [
            'Bucket' => $bucket,
            'Key' => $path,
            'ContentType' => $mime,
        ]);

        $presignedRequest = $client->createPresignedRequest($command, $expiresAt);

        return response()->json([
            'upload_url' => (string) $presignedRequest->getUri(),
            'path' => $path,
            'expires_at' => $expiresAt->toISOString(),
        ]);
    }

    public function confirm(Request $request)
    {
        $validated = $request->validate([
            'context' => [
                'sometimes',
                'string',
                Rule::in([
                    self::CONTEXT_REVIEW,
                    self::CONTEXT_AVATAR,
                    self::CONTEXT_ORDER,
                    self::CONTEXT_CONTACT,
                ]),
            ],
            'review_id' => [
                'required_unless:context,'.self::CONTEXT_AVATAR.','.self::CONTEXT_ORDER.','.self::CONTEXT_CONTACT,
                'integer',
                'exists:products,id',
            ],
            'order_id' => ['required_if:context,'.self::CONTEXT_ORDER, 'integer', 'min:1'],
            'contact_id' => ['required_if:context,'.self::CONTEXT_CONTACT, 'integer', 'min:1'],
            'path' => ['required', 'string', 'max:1024'],
        ]);

        $context = (string) ($validated['context'] ?? self::CONTEXT_REVIEW);
        $path = ltrim((string) $validated['path'], '/');

        $contextId = match ($context) {
            self::CONTEXT_AVATAR => (int) $request->user()?->id,
            self::CONTEXT_ORDER => (int) $validated['order_id'],
            self::CONTEXT_CONTACT => (int) $validated['contact_id'],
            default => (int) $validated['review_id'],
        };

        $requiresAuth = in_array($context, [self::CONTEXT_REVIEW, self::CONTEXT_AVATAR, self::CONTEXT_ORDER], true);
        if ($requiresAuth && ! $request->user()) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        if (! $this->isValidOriginalPath($path, $context, $contextId)) {
            return response()->json(['message' => 'Invalid path.'], 422);
        }

        $disk = Storage::disk('s3');
        $client = $disk->getClient();
        $bucket = (string) config('filesystems.disks.s3.bucket');

        try {
            $head = $client->headObject([
                'Bucket' => $bucket,
                'Key' => $path,
            ]);
        } catch (AwsException $e) {
            return response()->json(['message' => 'File not found.'], 422);
        }

        $mime = (string) ($head['ContentType'] ?? '');
        $mime = trim(Str::before($mime, ';'));
        $size = (int) ($head['ContentLength'] ?? 0);

        if ($context === self::CONTEXT_AVATAR && ! Str::startsWith($mime, 'image/')) {
            $disk->delete($path);

            return response()->json(['message' => 'Avatar must be an image.'], 422);
        }

        $validationError = $this->validateMimeAndSize($mime, $size);
        if ($validationError !== null) {
            $disk->delete($path);

            return response()->json(['message' => $validationError], 422);
        }

        $type = $this->resolveTypeFromMime($mime);

        $existing = UploadFile::query()->where('original_path', $path)->first();
        if ($existing) {
            if ($existing->context !== $context || (int) $existing->context_id !== $contextId) {
                return response()->json(['message' => 'Upload path already claimed by a different context.'], 409);
            }

            return response()->json([
                'file' => $existing,
                'url' => $disk->url($existing->original_path),
                'user' => $request->user(),
            ]);
        }

        $uploadFile = UploadFile::create([
            'context' => $context,
            'context_id' => $contextId,
            'type' => $type,
            'original_path' => $path,
            'mime' => $mime,
            'size' => $size,
            'status' => 'done',
        ]);

        if ($type === 'image') {
            ProcessImageThumbnail::dispatch($uploadFile->id);
        }

        if ($type === 'video') {
            ProcessVideoThumbnail::dispatch($uploadFile->id);
        }

        if ($context === self::CONTEXT_AVATAR) {
            $request->user()->forceFill(['profile_photo_path' => $path])->save();
        }

        return response()->json([
            'file' => $uploadFile,
            'url' => $disk->url($uploadFile->original_path),
            'user' => $request->user(),
        ]);
    }

    private function resolveTypeFromMime(string $mime): string
    {
        if (Str::startsWith($mime, 'image/')) {
            return 'image';
        }

        if (Str::startsWith($mime, 'video/')) {
            return 'video';
        }

        return 'document';
    }

    private function makeSafeFilename(string $originalName, string $mime): string
    {
        $base = pathinfo($originalName, PATHINFO_FILENAME);
        $base = trim($base) !== '' ? $base : 'file';

        $slug = Str::slug($base);
        $slug = $slug !== '' ? $slug : 'file';

        $timestamp = Carbon::now()->format('YmdHis');
        $random = Str::lower(Str::random(10));

        $extension = match ($mime) {
            'image/jpeg', 'image/jpg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'video/mp4' => 'mp4',
            'video/quicktime' => 'mov',
            'application/pdf' => 'pdf',
            'application/msword' => 'doc',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => 'docx',
            default => 'bin',
        };

        return "{$slug}-{$timestamp}-{$random}.{$extension}";
    }

    private function isValidOriginalPath(string $path, string $context, int $contextId): bool
    {
        if (Str::contains($path, ['..', '\\'])) {
            return false;
        }

        return match ($context) {
            self::CONTEXT_AVATAR => Str::startsWith($path, "avatars/{$contextId}/original/"),
            self::CONTEXT_ORDER => Str::startsWith($path, "orders/{$contextId}/original/"),
            self::CONTEXT_CONTACT => Str::startsWith($path, "contacts/{$contextId}/original/"),
            default => Str::startsWith($path, "reviews/{$contextId}/original/"),
        };
    }

    private function validateMimeAndSize(string $mime, int $size): ?string
    {
        if (! in_array($mime, self::ALLOWED_MIMES, true)) {
            return 'Invalid mime type.';
        }

        if ($size <= 0) {
            return 'Invalid file size.';
        }

        $type = $this->resolveTypeFromMime($mime);

        return match ($type) {
            'image' => $size > self::MAX_IMAGE_BYTES ? 'Image exceeds maximum size.' : null,
            'video' => $size > self::MAX_VIDEO_BYTES ? 'Video exceeds maximum size.' : null,
            default => $size > self::MAX_DOCUMENT_BYTES ? 'Document exceeds maximum size.' : null,
        };
    }

    private function reviewOriginalPath(int $reviewId, string $filename): string
    {
        return "reviews/{$reviewId}/original/{$filename}";
    }

    private function avatarOriginalPath(int $userId, string $filename): string
    {
        return "avatars/{$userId}/original/{$filename}";
    }

    private function contactOriginalPath(int $contactId, string $filename): string
    {
        return "contacts/{$contactId}/original/{$filename}";
    }

    private function orderOriginalPath(int $orderId, string $filename): string
    {
        return "orders/{$orderId}/original/{$filename}";
    }
}
