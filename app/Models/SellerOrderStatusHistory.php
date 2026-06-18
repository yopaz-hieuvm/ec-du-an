<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SellerOrderStatusHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'seller_order_id',
        'status',
        'label',
        'label_km',
        'description',
        'description_km',
        'happened_at',
        'meta',
    ];

    protected $casts = [
        'happened_at' => 'datetime',
        'meta' => 'array',
    ];

    public function sellerOrder(): BelongsTo
    {
        return $this->belongsTo(SellerOrder::class);
    }
}
