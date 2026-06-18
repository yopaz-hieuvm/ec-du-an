<?php

/**
 * Model: represents a product highlighted in featured placements.
 */

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeaturedProduct extends Model
{
    use HasFactory;

    public const TYPE_FEATURED = 'featured';

    public const TYPE_HOT_DEAL = 'hot_deal';

    public const TYPE_BEST_SELLER = 'best_seller';

    public const TYPE_TOP_RATED = 'top_rated';

    public const TYPES = [
        self::TYPE_FEATURED,
        self::TYPE_HOT_DEAL,
        self::TYPE_BEST_SELLER,
        self::TYPE_TOP_RATED,
    ];

    /**
     * Mass assignable attributes.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'product_id',
        'position',
        'started_at',
        'ended_at',
        'is_active',
        'type',
    ];

    /**
     * Cast date columns.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'started_at' => 'datetime',
        'ended_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    public function scopeVisible(Builder $query, ?\Carbon\CarbonInterface $now = null): Builder
    {
        $now ??= now();

        return $query
            ->where(function (Builder $builder) use ($now) {
                $builder
                    ->whereNull('started_at')
                    ->orWhere('started_at', '<=', $now);
            })
            ->where(function (Builder $builder) use ($now) {
                $builder
                    ->whereNull('ended_at')
                    ->orWhere('ended_at', '>=', $now);
            });
    }

    /**
     * Default attribute values.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'type' => self::TYPE_FEATURED,
    ];

    /**
     * Featured product belongs to a product.
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'product_id');
    }

    /**
     * Determine if the featured slot is currently active.
     */
    public function getIsActiveAttribute($value): bool
    {
        if (! $value) {
            return false;
        }

        $now = now();

        if ($this->started_at instanceof CarbonInterface && $now->lt($this->started_at)) {
            return false;
        }

        if ($this->ended_at instanceof CarbonInterface && $now->gt($this->ended_at)) {
            return false;
        }

        return true;
    }

    /**
     * Scope query to only include active products.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope query to a specific featured type.
     */
    public function scopeForType(Builder $query, string $type = self::TYPE_FEATURED): Builder
    {
        if (! in_array($type, self::TYPES, true)) {
            $type = self::TYPE_FEATURED;
        }

        return $query->where('type', $type);
    }
}
