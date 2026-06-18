<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MarketingBanner extends Model
{
    use HasFactory;

    public const STATUS_DRAFT = 'draft';

    public const STATUS_ACTIVE = 'active';

    public const STATUS_INACTIVE = 'inactive';

    /**
     * @var array<int, string>
     */
    protected $fillable = [
        'code',
        'name',
        'placement',
        'status',
        'start_at',
        'end_at',
    ];

    /**
     * @var array<string, string>
     */
    protected $casts = [
        'start_at' => 'datetime',
        'end_at' => 'datetime',
    ];

    /**
     * Retrieve only banners that are active for the current window.
     */
    public function scopeActive(Builder $query, ?CarbonInterface $now = null): Builder
    {
        $now ??= now();

        return $query
            ->where('status', self::STATUS_ACTIVE)
            ->where(function (Builder $builder) use ($now) {
                $builder
                    ->whereNull('start_at')
                    ->orWhere('start_at', '<=', $now);
            })
            ->where(function (Builder $builder) use ($now) {
                $builder
                    ->whereNull('end_at')
                    ->orWhere('end_at', '>=', $now);
            });
    }

    /**
     * Banner contains many items/slides.
     */
    public function items(): HasMany
    {
        return $this->hasMany(MarketingBannerItem::class, 'banner_id');
    }
}
