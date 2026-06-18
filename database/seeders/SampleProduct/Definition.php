<?php

namespace Database\Seeders\SampleProduct;

use Illuminate\Support\Str;

class Definition
{
    public const DEMO_PRODUCT = [
        'name' => 'iPhone 17',
        'slug' => 'iphone-17-001',
        'image_url' => 'products/iphone-17-finish-unselect-gallery-1.webp',
        'price' => 79_900,
    ];

    public const COLOR_IMAGE_MAP = [
        'Lavender' => 'products/iphone-17-lavender-1.webp',
        'Sage' => 'products/iphone-17-sage-1.webp',
        'Mist Blue' => 'products/iphone-17-mist-blue-1.webp',
        'White' => 'products/iphone-17-white-1.webp',
        'Black' => 'products/iphone-17-black-1.webp',
    ];

    /**
     * Build the canonical sample product definition.
     *
     * @return array<string, mixed>
     */
    public function product(): array
    {
        $productConfig = self::DEMO_PRODUCT;

        $name = $productConfig['name'] ?? 'iPhone 17';
        $slug = $productConfig['slug'] ?? Str::slug($name);
        $primaryImage =
            $productConfig['image_url'] ??
            'products/iphone-17-finish-unselect-gallery-1.webp';
        $skuBase = Str::upper(Str::slug($slug, '_'));
        $price = (int) ($productConfig['price'] ?? 79_900);

        return [
            'name' => $name,
            'name_km' => 'iPhone 17 Khmer Edition',
            'slug' => $slug,
            'description' => 'A hero iPhone 17 configuration featuring the A19 Bionic chip, 48MP optics, Wi‑Fi 7 and a vibrant Super Retina XDR display.',
            'description_km' => 'Khmer translation: A hero iPhone 17 configuration featuring the A19 Bionic chip, 48MP optics, Wi‑Fi 7 and a vibrant Super Retina XDR display.',
            'content' => <<<'HTML'
                <section class="space-y-4">
                    <p>
                        Discover how the iPhone 17 blends ceramic glass and aerospace-grade aluminum to deliver
                        a premium feel, 48 MP computational photography, and power-efficient A19 Bionic performance.
                    </p>
                    <ul class="list-disc pl-6">
                        <li>6.3" Super Retina XDR display with 2,000 nit HDR brightness.</li>
                        <li>Dual 48 MP camera system with Dolby Vision recording.</li>
                        <li>A19 Bionic chip with Neural Engine for on-device AI.</li>
                    </ul>
                </section>
            HTML,
            'content_km' => <<<'HTML'
                <section class="space-y-4">
                    <p>
                        Khmer description placeholder: ស្វែងយល់ពីវិធីដែល iPhone 17 ប្រើកញ្ចក់ Ceramic និងអាលុយមីញ៉ូមដើម្បីផ្តល់
                        នូវអារម្មណ៍ពិសេស ព្រីម៉ីយ៉ំ និងបញ្ហាអំពីកាមេរ៉ា 48 MP និងបំពង់កម្លាំង A19 Bionic ដែលថែមទៀត។
                    </p>
                    <ul class="list-disc pl-6">
                        <li>អេក្រង់ Super Retina XDR ទំហំ 6.3" ជាមួយពន្លឺ HDR 2,000 nit.</li>
                        <li>ប្រព័ន្ធកាមេរ៉ា 48 MP ដើម ជាមួយកាសការថត Dolby Vision។</li>
                        <li>ឈីប A19 Bionic ជាមួយ Neural Engine សម្រាប់ AI នៅលើឧបករណ៍។</li>
                    </ul>
                </section>
            HTML,
            'specs' => $this->specs(),
            'specs_km' => $this->specsKhmer(),
            'image_url' => $primaryImage,
            'type' => 'variable',
            'price' => $price,
            'old_price' => $this->resolveOldPrice($price),
            'stock' => 180,
            'rate' => 4.9,
            'sold' => 1100,
            'reviews_count' => 764,
            'variants' => $this->variantMatrix($name, $skuBase),
        ];
    }

    public function specs(): array
    {
        return [
            ['label' => 'Processor', 'value' => 'A19 Bionic (3 nm) · 6-core CPU · 6-core GPU · 18-core Neural Engine'],
            [
                'label' => 'Display',
                'value' => '6.3" Super Retina XDR OLED · 120 Hz ProMotion · 2556×1188 · Ceramic Shield 2',
            ],
            [
                'label' => 'Camera & Video',
                'value' => 'Dual 48 MP (wide + ultra wide) with sensor-shift OIS · Dolby Vision HDR recording',
            ],
            ['label' => 'Battery', 'value' => 'Up to 26 hrs video playback · USB-C PD 35 W · MagSafe 2 15 W'],
            ['label' => 'Storage', 'value' => '256 GB / 512 GB NVMe · PCIe 4.0'],
        ];
    }

    public function specsKhmer(): array
    {
        return [
            ['label' => 'ក្រុមឈីបទក', 'value' => 'A19 Bionic (3 nm) · CPU 6-core · GPU 6-core · Neural Engine 18-core'],
            [
                'label' => 'អេក្រង់',
                'value' => '6.3" Super Retina XDR OLED · 120 Hz ProMotion · 2556×1188 · កញ្ចក់ Ceramic Shield 2',
            ],
            [
                'label' => 'កាមេរ៉ា និងវីដេអូ',
                'value' => 'Dual 48 MP (ទូលំទូលាយ + ultra wide) ជាមួយ sensor-shift OIS · ថត Dolby Vision HDR',
            ],
            ['label' => 'ថាមពល', 'value' => 'ឈប់រហូតដល់ 26 ម៉ោង · USB-C PD 35 W · MagSafe 2 15 W'],
            ['label' => 'កន្លែងផ្ទុក', 'value' => '256 GB / 512 GB NVMe · PCIe 4.0'],
        ];
    }

    /**
     * Calculate an old price between 10% and 50% higher than current price.
     */
    public function resolveOldPrice(?int $price): ?int
    {
        if ($price === null) {
            return null;
        }

        $multiplier = mt_rand(110, 150) / 100;

        return (int) round($price * $multiplier);
    }

    /**
     * Map color labels to demo image paths.
     *
     * @return array<string, string>
     */
    public function colorImages(): array
    {
        return self::COLOR_IMAGE_MAP;
    }

    /**
     * Map colors to gallery image paths for demo variants.
     *
     * @return array<string, array<int, string>>
     */
    public function colorGallery(): array
    {
        return [
            'Lavender' => [
                // 'products/iphone-17-finish-unselect-gallery-1.webp',
                'products/iphone-17-lavender-1.webp',
                'products/iphone-17-lavender-2.webp',
                'products/iphone-17-lavender-3.webp',
            ],
            'Sage' => [
                'products/iphone-17-sage-1.webp',
                'products/iphone-17-sage-2.webp',
                'products/iphone-17-sage-3.webp',
            ],
            'Mist Blue' => [
                'products/iphone-17-mist-blue-1.webp',
                'products/iphone-17-mist-blue-2.webp',
                'products/iphone-17-mist-blue-3.webp',
            ],
            'White' => [
                'products/iphone-17-white-1.webp',
                'products/iphone-17-white-2.webp',
                'products/iphone-17-white-3.webp',
            ],
            'Black' => [
                'products/iphone-17-black-1.webp',
                'products/iphone-17-black-2.webp',
                'products/iphone-17-black-3.webp',
            ],
        ];
    }

    /**
     * Static list of color options to seed.
     *
     * @return array<int, array{label: string, value: string}>
     */
    public function colorOptions(): array
    {
        return [
            ['label' => 'Lavender', 'value' => '#d1c4e9'],
            ['label' => 'Sage', 'value' => '#c3d5c0'],
            ['label' => 'Mist Blue', 'value' => '#a5c3d9'],
            ['label' => 'White', 'value' => '#f5f5f5'],
            ['label' => 'Black', 'value' => '#0b0d11'],
        ];
    }

    /**
     * Static list of storage options to seed.
     *
     * @return array<int, array{label: string, price: int, stock: int}>
     */
    public function storageOptions(): array
    {
        return [
            ['label' => '256GB', 'price' => 79_900, 'stock' => 90],
            ['label' => '512GB', 'price' => 89_900, 'stock' => 70],
        ];
    }

    /**
     * Build the cross product of colors and storage options for the demo product.
     *
     * @return array<int, array<string, mixed>>
     */
    public function variantMatrix(string $name, string $skuBase): array
    {
        $images = $this->colorImages();
        $colors = array_keys($images);
        $storages = $this->storageOptions();

        $variants = [];

        foreach ($colors as $colorIndex => $color) {
            foreach ($storages as $storageIndex => $storage) {
                $sku = sprintf(
                    '%s-%s-%s',
                    $skuBase,
                    Str::upper(Str::slug($color, '')),
                    Str::upper(Str::slug($storage['label'], ''))
                );
                $price = (int) ($storage['price'] ?? 0);

                $variants[] = [
                    'sku' => $sku,
                    'name' => sprintf('%s | %s', $color, $storage['label']),
                    'price' => $price,
                    'old_price' => $this->resolveOldPrice($price),
                    'stock' => $storage['stock'],
                    'image_url' => $images[$color] ?? $images['Lavender'],
                    'is_default' => 0,
                ];
            }
        }

        return $variants;
    }

    /**
     * Build the SKU format used by the sample product variants.
     */
    public function variantSku(string $slug, string $colorLabel, string $storageLabel): string
    {
        return sprintf(
            '%s-%s-%s',
            Str::upper(Str::slug($slug, '_')),
            Str::upper(Str::slug($colorLabel, '')),
            Str::upper(Str::slug($storageLabel, ''))
        );
    }

    /**
     * Build a map of SKU to gallery definitions.
     *
     * @return array<string, array{color: string, images: array<int, string>}>
     */
    public function variantGalleryMap(string $productSlug): array
    {
        $map = [];

        foreach ($this->colorGallery() as $color => $images) {
            foreach ($this->storageOptions() as $storage) {
                $sku = $this->variantSku($productSlug, $color, $storage['label']);

                $map[$sku] = [
                    'color' => $color,
                    'images' => $images,
                ];
            }
        }

        return $map;
    }

    public function demoProductConfig(): array
    {
        return self::DEMO_PRODUCT;
    }

    public function demoProductSlug(): ?string
    {
        return self::DEMO_PRODUCT['slug'] ?? null;
    }
}
