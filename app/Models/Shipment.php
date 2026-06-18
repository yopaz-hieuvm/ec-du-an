<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shipment extends Model
{
    use HasFactory;

    protected $fillable = [
        'seller_order_id',
        'provider',
        'service_code',
        'fee',
        'tracking_code',
        'status',
        'raw_request',
        'raw_response',
    ];

    protected $casts = [
        'fee' => 'integer',
        'raw_request' => 'array',
        'raw_response' => 'array',
    ];

    public function sellerOrder(): BelongsTo
    {
        return $this->belongsTo(SellerOrder::class);
    }
}
