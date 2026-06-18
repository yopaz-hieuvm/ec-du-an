<?php

/**
 * Model: represents a product listed by a seller.
 */

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Product extends Model
{
    use HasFactory;

    /**
     * Mass assignable attributes.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'seller_id',
        'brand_id',
        'name',
        'name_km',
        'slug',
        'description',
        'description_km',
        'content',
        'content_km',
        'image_url',
        'type',
        'price',
        'old_price',
        'stock',
        'rate',
        'sold',
        'reviews_count',
        'is_active',
        'is_hot',
        'specs',
        'specs_km',
        'related_product_ids',
    ];

    /**
     * Attribute type casting.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'price' => 'integer',
        'old_price' => 'integer',
        'rate' => 'float',
        'sold' => 'integer',
        'reviews_count' => 'integer',
        'is_active' => 'boolean',
        'is_hot' => 'boolean',
        'specs' => 'array',
        'specs_km' => 'array',
        'related_product_ids' => 'array',
    ];

    /**
     * Product belongs to a seller.
     */
    public function seller(): BelongsTo
    {
        return $this->belongsTo(Seller::class, 'seller_id');
    }

    /**
     * Product belongs to a brand.
     */
    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class, 'brand_id');
    }

    /**
     * Product has many configured attributes.
     */
    public function productAttributes(): HasMany
    {
        return $this->hasMany(ProductAttribute::class, 'product_id');
    }

    /**
     * Product has many variants.
     */
    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class, 'product_id');
    }

    /**
     * Alias for product variants to match attribute relations.
     */
    public function productVariants(): HasMany
    {
        return $this->hasMany(ProductVariant::class, 'product_id');
    }

    /**
     * Product belongs to many categories via the pivot table.
     */
    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'product_categories')
            ->withPivot('is_primary');
    }

    /**
     * Scope query to only include active products.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Accessor to retrieve the default variant.
     */
    public function getDefaultVariantAttribute(): ?ProductVariant
    {
        if ($this->relationLoaded('variants')) {
            return $this->variants->firstWhere('is_default', true);
        }

        return $this->variants()
            ->where('is_default', true)
            ->first();
    }

    /**
     * Get the canonical frontend URL for this product.
     */
    public function url(): string
    {
        return route('product.show', [
            'slug' => $this->slug,
            'id' => $this->id,
        ]);
    }

    // /**
    //  * All flash sale items of this product (including past and future).
    //  */
    // public function flashSaleItems(): HasMany
    // {
    //     return $this->hasMany(FlashSaleItem::class, 'product_id');
    // }

    /**
     * The currently active flash sale item for this product.
     */
    public function activeFlashSaleItem(): HasOne
    {
        return $this->hasOne(FlashSaleItem::class, 'product_id');
    }

    /**
     * Flash sale data for this product (delegated to FlashSaleService).
     */
    public function getFlashSaleAttribute(): array
    {
        return app(\App\Services\FlashSaleService::class)->getFlashSaleInfo($this);
    }

    /**
     * Final price after applying flash sale (if any).
     */
    public function getFinalPriceAttribute(): int
    {
        return $this->flash_sale['final_price'] ?? $this->price;
    }

    public function scopeWithDefault($query)
    {
        return $query->with([
            'activeFlashSaleItem',
            'activeFlashSaleItem.campaign',
            'seller',
        ]);
    }
}
