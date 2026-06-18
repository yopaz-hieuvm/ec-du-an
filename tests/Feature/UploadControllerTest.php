<?php

namespace Tests\Feature;

use App\Jobs\ProcessImageThumbnail;
use App\Models\Product;
use App\Models\User;
use Aws\CommandInterface;
use Aws\S3\S3Client;
use GuzzleHttp\Psr7\Request as Psr7Request;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Storage;
use Mockery;
use Tests\TestCase;

class UploadControllerTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $this->withMiddleware();

        config([
            'filesystems.disks.s3.bucket' => 'test-bucket',
        ]);
    }

    protected function tearDown(): void
    {
        Mockery::close();

        parent::tearDown();
    }

    public function test_avatar_presign_returns_presigned_url_and_path(): void
    {
        $user = User::factory()->create();

        $this->mockS3PresignPut('https://example.test/presigned-put');

        $response = $this->actingAs($user)->postJson('/api/uploads/presign', [
            'context' => 'avatar',
            'name' => 'My Avatar.png',
            'mime' => 'image/png',
            'size' => 1024,
        ]);

        $response->assertOk();
        $response->assertJsonStructure(['upload_url', 'path', 'expires_at']);
        $this->assertSame('https://example.test/presigned-put', $response->json('upload_url'));
        $this->assertStringStartsWith("avatars/{$user->id}/original/", (string) $response->json('path'));
    }

    public function test_review_presign_accepts_quicktime_video(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create();

        $this->mockS3PresignPut('https://example.test/presigned-put');

        $response = $this->actingAs($user)->postJson('/api/uploads/presign', [
            'context' => 'review',
            'review_id' => $product->id,
            'name' => 'clip.mov',
            'mime' => 'video/quicktime',
            'size' => 2048,
        ]);

        $response->assertOk();
        $response->assertJsonStructure(['upload_url', 'path', 'expires_at']);
        $this->assertStringStartsWith("reviews/{$product->id}/original/", (string) $response->json('path'));
    }

    public function test_avatar_confirm_creates_upload_file_and_updates_user_profile_photo_path(): void
    {
        Bus::fake();

        $user = User::factory()->create();
        $path = "avatars/{$user->id}/original/avatar-20250101010101-abcdef1234.png";

        [$disk, $client] = $this->mockS3DiskWithClient();

        $client->shouldReceive('headObject')
            ->once()
            ->with([
                'Bucket' => 'test-bucket',
                'Key' => $path,
            ])
            ->andReturn([
                'ContentType' => 'image/png',
                'ContentLength' => 2048,
            ]);

        $disk->shouldReceive('url')
            ->with($path)
            ->andReturn("https://cdn.example.test/{$path}");

        $disk->shouldNotReceive('delete');

        $response = $this->actingAs($user)->postJson('/api/uploads/confirm', [
            'context' => 'avatar',
            'path' => $path,
        ]);

        $response->assertOk();
        $response->assertJsonPath('file.context', 'avatar');
        $response->assertJsonPath('file.context_id', $user->id);
        $response->assertJsonPath('file.type', 'image');
        $response->assertJsonPath('file.original_path', $path);
        $response->assertJsonPath('url', "https://cdn.example.test/{$path}");

        $this->assertDatabaseHas('upload_files', [
            'context' => 'avatar',
            'context_id' => $user->id,
            'type' => 'image',
            'original_path' => $path,
            'mime' => 'image/png',
            'size' => 2048,
            'status' => 'done',
        ]);

        $user->refresh();
        $this->assertSame($path, $user->profile_photo_path);

        Bus::assertDispatched(ProcessImageThumbnail::class);
    }

    public function test_avatar_confirm_rejects_invalid_mime_and_deletes_object(): void
    {
        $user = User::factory()->create();
        $path = "avatars/{$user->id}/original/not-an-image.bin";

        [$disk, $client] = $this->mockS3DiskWithClient();

        $client->shouldReceive('headObject')
            ->once()
            ->with([
                'Bucket' => 'test-bucket',
                'Key' => $path,
            ])
            ->andReturn([
                'ContentType' => 'text/plain',
                'ContentLength' => 12,
            ]);

        $disk->shouldReceive('delete')
            ->once()
            ->with($path)
            ->andReturn(true);

        $response = $this->actingAs($user)->postJson('/api/uploads/confirm', [
            'context' => 'avatar',
            'path' => $path,
        ]);

        $response->assertStatus(422);
        $this->assertDatabaseMissing('upload_files', [
            'original_path' => $path,
        ]);
    }

    private function mockS3PresignPut(string $url): void
    {
        [$disk, $client] = $this->mockS3DiskWithClient();

        $command = Mockery::mock(CommandInterface::class);

        $client->shouldReceive('getCommand')
            ->once()
            ->with('PutObject', Mockery::on(function (array $args): bool {
                return ($args['Bucket'] ?? null) === 'test-bucket'
                    && is_string($args['Key'] ?? null)
                    && is_string($args['ContentType'] ?? null);
            }))
            ->andReturn($command);

        $client->shouldReceive('createPresignedRequest')
            ->once()
            ->with($command, Mockery::any())
            ->andReturn(new Psr7Request('PUT', $url));
    }

    /**
     * @return array{0:\Mockery\MockInterface,1:\Mockery\MockInterface}
     */
    private function mockS3DiskWithClient(): array
    {
        $disk = Mockery::mock();
        $client = Mockery::mock(S3Client::class);

        $disk->shouldReceive('getClient')->andReturn($client);
        Storage::shouldReceive('disk')->with('s3')->andReturn($disk);

        return [$disk, $client];
    }
}
