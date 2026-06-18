<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Validation\ValidationException;

class CompareList extends Model
{
    use HasFactory;

    public const MAX_ITEMS = 3;

    /**
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'token',
        'is_active',
    ];

    /**
     * Attribute casting.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_active' => 'boolean',
    ];

    /**
     * Compare list contains many items.
     */
    public function items(): HasMany
    {
        return $this->hasMany(CompareItem::class)->orderBy('created_at');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function addVariant(ProductVariant $variant): CompareItem
    {
        $existingVariant = $this->items()
            ->where('product_variant_id', $variant->id)
            ->exists();

        $this->guardAgainstLimit($existingVariant);

        return $this->items()->updateOrCreate(
            [
                'product_variant_id' => $variant->id,
            ],
            [
                'product_id' => $variant->product_id,
            ],
        );
    }

    public function addProduct(Product $product): CompareItem
    {
        $variant = $product->defaultVariant ?? $product->variants()->where('is_default', true)->first();

        if ($variant) {
            return $this->addVariant($variant);
        }

        $existingProduct = $this->items()
            ->where('product_id', $product->id)
            ->whereNull('product_variant_id')
            ->exists();

        $this->guardAgainstLimit($existingProduct);

        return $this->items()->updateOrCreate(
            [
                'product_id' => $product->id,
                'product_variant_id' => null,
            ],
        );
    }

    /**
     * Scope query to only include active products.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    protected function guardAgainstLimit(bool $alreadyExists): void
    {
        if ($alreadyExists) {
            return;
        }

        $currentCount = $this->items()->count();

        if ($currentCount >= self::MAX_ITEMS) {
            throw ValidationException::withMessages([
                'compare' => [__('compare.limit_reached')],
            ]);
        }
    }
}
