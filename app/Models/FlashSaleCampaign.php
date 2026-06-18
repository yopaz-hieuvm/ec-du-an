<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FlashSaleCampaign extends Model
{
    use HasFactory;

    protected $table = 'flash_sale_campaigns';

    protected $fillable = [
        'name',
        'slug',
        'start_at',
        'end_at',
        'status',
        'discount_type',
        'discount_value',
        'background_image',
        'side_banner',
        'top_banner',
        'is_featured',
        'priority',
    ];

    protected $casts = [
        'start_at' => 'datetime',
        'end_at' => 'datetime',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(FlashSaleItem::class, 'campaign_id');
    }
}
