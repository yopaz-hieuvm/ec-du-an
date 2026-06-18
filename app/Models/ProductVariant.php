<?php

/**
 * Model: represents a specific purchasable product variant.
 */

namespace App\Models;

use App\Services\FlashSaleService;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductVariant extends Model
{
    use HasFactory;

    /**
     * Mass assignable attributes.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'product_id',
        'sku',
        'name',
        'price',
        'old_price',
        'stock',
        'sold',
        'image_url',
        'is_default',
        'is_active',
        'weight',
        'width',
        'height',
        'length'
    ];

    /**
     * Cast attributes to native types.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_default' => 'boolean',
        'price' => 'integer',
        'old_price' => 'integer',
        'sold' => 'integer',
        'is_active' => 'boolean',
        'weight' => 'integer',
        'width' => 'integer',
        'height' => 'integer',
        'length' => 'integer',
    ];

    /**
     * Variant belongs to a product.
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id');
    }

    /**
     * Variant belongs to many attribute values.
     */
    public function attributeValues(): BelongsToMany
    {
        return $this->belongsToMany(
            ProductAttributeValue::class,
            'product_variant_values',
            'product_variant_id',
            'product_attribute_value_id'
        )->using(ProductVariantValue::class);
    }

    /**
     * Variant gallery images.
     */
    public function images(): HasMany
    {
        return $this->hasMany(VariantImage::class, 'product_variant_id')
            ->orderBy('position');
    }

    /**
     * Resolve the storefront URL for this variant.
     */
    public function url(): ?string
    {
        $product = $this->relationLoaded('product')
            ? $this->product
            : $this->product()
                ->select('id', 'slug')
                ->first();

        if (!$product) {
            return null;
        }

        return route('product.show', [
            'slug' => $product->slug,
            'id' => $product->id,
            'variant_id' => $this->getKey(),
        ]);
    }

    public function getFinalPriceAttribute(): int
    {
        return app(FlashSaleService::class)->calculateFinalPriceProductVariant($this);
    }
}
