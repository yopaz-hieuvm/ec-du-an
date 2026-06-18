<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FlashSaleUserLimit extends Model
{
    use HasFactory;

    protected $table = 'flash_sale_user_limits';

    protected $fillable = [
        'user_id',
        'flash_sale_item_id',
        'quantity',
    ];

    protected $casts = [
        'user_id' => 'integer',
        'flash_sale_item_id' => 'integer',
        'quantity' => 'integer',
    ];
}
