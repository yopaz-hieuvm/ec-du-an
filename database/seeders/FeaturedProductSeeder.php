<?php

/**
 * Seeder: populate featured product listings for initial storefront experience.
 */

namespace Database\Seeders;

use App\Models\FeaturedProduct;
use App\Models\Product;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;

class FeaturedProductSeeder extends Seeder
{
    private const SLOTS_PER_TYPE = 20;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = CarbonImmutable::now();
        $position = 1;
        $reservedProductIds = [];

        $demoSlug = SampleProductSeeder::demoProductSlug();
        $demoProductId = $demoSlug
            ? Product::query()->where('slug', $demoSlug)->value('id')
            : null;

        $highestProductId = Product::query()->orderByDesc('id')->value('id');

        foreach (FeaturedProduct::TYPES as $index => $type) {
            $forceInclude = [];

            if ($index === 0) {
                $forceInclude[] = $highestProductId;
                $forceInclude[] = $demoProductId;
            }

            $slotIds = $this->selectRandomProductsForType($type, $reservedProductIds, $forceInclude);

            foreach ($slotIds as $productId) {
                $this->featureProduct($productId, $position++, $now, $type);
                $reservedProductIds[] = $productId;
            }
        }
    }

    /**
     * Pick randomized product IDs for a featured type.
     *
     * @param  array<int, int>  $reserved
     * @param  array<int, int|null>  $forceInclude
     * @return array<int, int>
     */
    private function selectRandomProductsForType(string $type, array $reserved, array $forceInclude): array
    {
        $query = Product::query();

        if (! empty($reserved)) {
            $query->whereNotIn('id', $reserved);
        }

        $slotIds = $query
            ->inRandomOrder()
            ->limit(self::SLOTS_PER_TYPE)
            ->pluck('id')
            ->toArray();

        $forceInclude = array_filter(array_unique($forceInclude), fn ($id) => is_int($id));

        foreach ($forceInclude as $forcedId) {
            if (in_array($forcedId, $slotIds, true)) {
                continue;
            }

            if (count($slotIds) < self::SLOTS_PER_TYPE) {
                $slotIds[] = $forcedId;

                continue;
            }

            $slotIds[array_rand($slotIds)] = $forcedId;
        }

        return $slotIds;
    }

    private function featureProduct(int $productId, int $position, CarbonImmutable $window, string $type): void
    {
        FeaturedProduct::query()->updateOrCreate(
            ['product_id' => $productId],
            [
                'position' => $position,
                'started_at' => $window,
                'ended_at' => $window->addDays(100),
                'is_active' => true,
                'type' => $type,
            ],
        );
    }
}
