<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Wishlist extends Model
{
    use HasFactory;

    /**
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'is_active',
    ];

    /**
     * @var array<string, string>
     */
    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Wishlist belongs to a user (optional).
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Items stored in the wishlist.
     */
    public function items(): HasMany
    {
        return $this->hasMany(WishlistItem::class);
    }

    /**
     * Add or update an item for the given variant.
     */
    public function addVariant(ProductVariant $variant): WishlistItem
    {
        return $this->items()->updateOrCreate(
            [
                'product_variant_id' => $variant->id,
            ],
            [
                'product_id' => $variant->product_id,
            ],
        );
    }

    /**
     * Add or update an item referencing the provided product.
     */
    public function addProduct(Product $product): WishlistItem
    {
        if ($product->relationLoaded('defaultVariant') || $product->relationLoaded('variants')) {
            $variant = $product->defaultVariant;
        } else {
            $variant = $product->variants()
                ->where('is_default', true)
                ->first();
        }

        if ($variant) {
            return $this->addVariant($variant);
        }

        return $this->items()->updateOrCreate(
            [
                'product_id' => $product->id,
                'product_variant_id' => null,
            ],
        );
    }

    /**
     * Scope query to only include active wishlists.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
