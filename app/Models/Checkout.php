<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Checkout extends Model
{
    use HasFactory;

    protected $fillable = [
        'checkout_number',
        'user_id',
        'status',
        'payment_status',
        'currency',
        'base_currency',
        'grand_total_base',
        'display_currency',
        'display_exchange_rate',
        'display_grand_total',
        'subtotal',
        // 'tax_total',
        'discount_total',
        'shipping_total',
        'total',
        'meta',
    ];

    protected $casts = [
        'subtotal' => 'integer',
        // 'tax_total' => 'integer',
        'discount_total' => 'integer',
        'shipping_total' => 'integer',
        'total' => 'integer',
        'grand_total_base' => 'integer',
        'display_exchange_rate' => 'float',
        'display_grand_total' => 'float',
        'meta' => 'array',
    ];

    public function sellerOrders(): HasMany
    {
        return $this->hasMany(SellerOrder::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function address(): HasOne
    {
        return $this->hasOne(CheckoutAddress::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
