<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FlashSaleItem extends Model
{
    use HasFactory;

    protected $table = 'flash_sale_items';

    protected $fillable = [
        'campaign_id',
        'product_id',
        'variant_id',
        'flash_price',
        'discount_percent',
        'discount_amount',
        'flash_quantity',
        'sold_quantity',
        'limit_per_user',
        'sort_order',
        'status',
    ];

    protected $casts = [
        'flash_price' => 'integer',
        'discount_percent' => 'integer',
        'discount_amount' => 'integer',
        'flash_quantity' => 'integer',
        'sold_quantity' => 'integer',
        'limit_per_user' => 'integer',
        'sort_order' => 'integer',
        'status' => 'string',
    ];

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(FlashSaleCampaign::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'variant_id');
    }
}
