<?php

/**
 * Seeder: populate robust product catalogs for every seller.
 */

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Seller;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    /**
     * Cached collection of category ids.
     *
     * @var Collection<int, int>
     */
    private Collection $categoryIds;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::beginTransaction();
        Model::unguard();
        $this->categoryIds = Category::query()
            ->where('is_active', true)
            ->pluck('id');

        if ($this->categoryIds->isEmpty()) {
            Model::reguard();
            DB::commit();

            return;
        }

        $perSellerCount = php_sapi_name() === 'cli' && app()->environment('testing') ? 10 : 100;

        Seller::query()->each(function (Seller $seller) use ($perSellerCount) {
            foreach (range(1, $perSellerCount) as $index) {
                $product = $this->createProductForSeller($seller, $index);
                $variantCount = $this->createVariants($product);
                if ($variantCount > 1 && $product->type !== 'variable') {
                    $product->forceFill(['type' => 'variable'])->save();
                }
                $this->attachCategories($product);
            }
        });
        Model::reguard();
        DB::commit();
    }

    /**
     * Create a single product for a given seller.
     */
    private function createProductForSeller(Seller $seller, int $index): Product
    {
        $faker = fake();

        $content = $faker->sentences(rand(1, 3), true);

        $name = sprintf(
            '%s %s %d-%03d',
            ucfirst(Arr::random($this->adjectives())),
            ucfirst(Arr::random($this->nouns())),
            $seller->id,
            $index
        );

        // Cycle through the 10 hosted product images (use 10 when divisible).
        $imageNumber = $index % 10 ?: 10;
        $image_url = "featured-products/featured-products-$imageNumber.png";

        return Product::query()->create([
            'seller_id' => $seller->id,
            'name' => $name,
            'slug' => Str::slug($name),
            'description' => $content,
            'content' => $content,
            // 'specs' => $this->defaultSpecs(),
            // 'specs_km' => $this->defaultSpecsKhmer(),
            'image_url' => $image_url,
            'type' => 'simple',
            'price' => $price = $faker->numberBetween(1_250, 87_500),
            'old_price' => $this->resolveOldPrice($price),
            'stock' => $faker->numberBetween(20, 240),
            'rate' => round($faker->randomFloat(1, 0, 5), 1),
            'sold' => $faker->numberBetween(0, 5000),
            'reviews_count' => $faker->numberBetween(0, 1500),
            'is_active' => $faker->boolean(90),
            'is_hot' => $faker->boolean(30),
        ]);
    }

    /**
     * Create one to five variants for the product, ensuring a default variant exists.
     */
    private function createVariants(Product $product): int
    {
        $faker = fake();
        $variantCount = $faker->numberBetween(1, 5);

        // Default variant mirrors the product's base price and stock.
        ProductVariant::query()->create([
            'product_id' => $product->id,
            'sku' => $this->generateSku($product->id, 1),
            'name' => $product->name,
            'price' => $product->price,
            'old_price' => $product->old_price ?? $this->resolveOldPrice($product->price),
            'stock' => $product->stock,
            'weight' => $faker->numberBetween(10, 20),
            'width' => $faker->numberBetween(10, 20),
            'length' => $faker->numberBetween(10, 20),
            'height' => $faker->numberBetween(10, 20),
            'image_url' => $product->image_url,
            'is_default' => true,
            'is_active' => true,
        ]);

        if ($variantCount === 1) {
            return 1;
        }

        foreach (range(2, $variantCount) as $order) {
            $variantName = sprintf(
                '%s - %s',
                $product->name,
                Arr::random($this->variantSuffixes())
            );

            ProductVariant::query()->create([
                'product_id' => $product->id,
                'sku' => $this->generateSku($product->id, $order),
                'name' => $variantName,
                'price' => $variantPrice = $this->variantPrice($product->price),
                'old_price' => $this->resolveOldPrice($variantPrice),
                'stock' => $faker->numberBetween(10, 160),
                'weight' => $faker->numberBetween(10, 20),
                'width' => $faker->numberBetween(10, 20),
                'length' => $faker->numberBetween(10, 20),
                'height' => $faker->numberBetween(10, 20),
                'image_url' => 'products/product01.png',
                'is_default' => false,
                'is_active' => $faker->boolean(85),
            ]);
        }

        return $variantCount;
    }

    /**
     * Attach the product to one or more random categories.
     */
    private function attachCategories(Product $product): void
    {
        $count = min($this->categoryIds->count(), fake()->numberBetween(1, 3));
        $selection = $this->categoryIds->random($count);
        $categoryIds = $selection instanceof Collection ? $selection->values()->all() : [$selection];

        $product->categories()->attach(
            collect($categoryIds)->mapWithKeys(
                fn(int $categoryId, int $index) => [
                    $categoryId => ['is_primary' => $index === 0],
                ]
            )->all()
        );
    }

    /**
     * Generate a random SKU code with context.
     */
    private function generateSku(int $productId, int $variantOrder): string
    {
        return sprintf(
            'SKU-%05d-%02d-%s',
            $productId,
            $variantOrder,
            Str::upper(Str::random(4))
        );
    }

    /**
     * Calculate a variant price relative to the product base.
     */
    private function variantPrice(int $basePrice): int
    {
        $modifier = fake()->randomFloat(2, 0.85, 1.25);

        return max(125, (int) round($basePrice * $modifier));
    }

    /**
     * Resolve an old price that is 10% to 50% higher than current price.
     */
    private function resolveOldPrice(?int $price): ?int
    {
        if ($price === null) {
            return null;
        }

        $multiplier = fake()->randomFloat(2, 1.1, 1.5);

        return (int) round($price * $multiplier);
    }

    /**
     * Sample adjectives for product naming.
     *
     * @return array<int, string>
     */
    private function adjectives(): array
    {
        return [
            'premium',
            'smart',
            'sleek',
            'artisan',
            'eco',
            'compact',
            'modular',
            'wireless',
            'digital',
            'hybrid',
        ];
    }

    /**
     * Sample nouns for product naming.
     *
     * @return array<int, string>
     */
    private function nouns(): array
    {
        return [
            'speaker',
            'backpack',
            'monitor',
            'keyboard',
            'headset',
            'thermos',
            'lamp',
            'camera',
            'notebook',
            'router',
        ];
    }

    /**
     * Variant suffix descriptors to differentiate non-default options.
     *
     * @return array<int, string>
     */
    private function variantSuffixes(): array
    {
        return [
            'Limited Edition',
            'Matte Finish',
            'XL Size',
            'Travel Kit',
            'Starter Pack',
            'Pro Series',
            'Bundle',
            'Refurbished',
            'Seasonal Color',
            'Extended Warranty',
        ];
    }
}
