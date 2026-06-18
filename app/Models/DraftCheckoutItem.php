<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DraftCheckoutItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'draft_checkout_id',
        'cart_item_id',
        'product_id',
        'variant_id',
        'seller_id',
        'qty',
        'unit_price',
        'discount_amount',
        'line_total',
        'product_snapshot',
    ];

    protected $casts = [
        'unit_price' => 'integer',
        'discount_amount' => 'integer',
        'line_total' => 'integer',
        'product_snapshot' => 'array',
    ];

    public function draftCheckout(): BelongsTo
    {
        return $this->belongsTo(DraftCheckout::class);
    }
}
