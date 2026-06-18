<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SellerOrder extends Model
{
    use HasFactory;

    public const STATUS_WAITING_PAYMENT = 'waiting_payment';

    public const STATUS_WAITING_CONFIRMATION = 'waiting_confirmation';

    public const STATUS_PACKAGING = 'packaging';

    public const STATUS_DELIVERING = 'delivering';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_CANCELLED = 'cancelled';

    public const STATUS_RETURNED = 'returned';

    protected $fillable = [
        'seller_order_number',
        'checkout_id',
        'user_id',
        'seller_id',
        'warehouse_id',
        'status',
        'is_received',
        'currency',
        'base_currency',
        'total_base_amount',
        'display_currency',
        'display_exchange_rate',
        'display_total_amount',
        'subtotal',
        'discount_total',
        'shipping_total',
        'total',
        'shipping_method',
        'shipping_address',
        'customer_name',
        'customer_email',
        'customer_phone',
        'meta',
    ];

    protected $casts = [
        'subtotal' => 'integer',
        'discount_total' => 'integer',
        'shipping_total' => 'integer',
        'total' => 'integer',
        'is_received' => 'boolean',
        'total_base_amount' => 'integer',
        'display_exchange_rate' => 'float',
        'display_total_amount' => 'float',
        'meta' => 'array',
    ];

    public function scopeForStatus(Builder $query, string $status): Builder
    {
        return $query->where('status', $status);
    }

    public function scopeSearch(Builder $query, string $term): Builder
    {
        $term = trim($term);

        if ($term === '') {
            return $query;
        }

        $like = "%{$term}%";

        return $query->where(function (Builder $builder) use ($like) {
            $builder->where('seller_order_number', 'like', $like)
                ->orWhereHas('seller', function (Builder $sellerQuery) use ($like) {
                    $sellerQuery->where('shop_name', 'like', $like)
                        ->orWhere('name', 'like', $like);
                })
                ->orWhereHas('items', function (Builder $itemQuery) use ($like) {
                    $itemQuery->where('name', 'like', $like);
                });
        });
    }

    public function items(): HasMany
    {
        return $this->hasMany(SellerOrderItem::class);
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(SellerOrderStatusHistory::class)
            ->orderBy('happened_at');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(Seller::class);
    }

    public function checkout(): BelongsTo
    {
        return $this->belongsTo(Checkout::class);
    }

    public function shipments(): HasMany
    {
        return $this->hasMany(Shipment::class);
    }

    public function paymentAllocations(): HasMany
    {
        return $this->hasMany(PaymentAllocation::class);
    }

    public function getRouteKeyName(): string
    {
        return 'seller_order_number';
    }
}
