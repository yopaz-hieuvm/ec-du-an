<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CheckoutAddress extends Model
{
    use HasFactory;

    protected $fillable = [
        'checkout_id',
        'province_id',
        'province_name',
        'district_id',
        'district_name',
        'commune_id',
        'commune_name',
        'address_line',
        'country',
    ];

    public function checkout(): BelongsTo
    {
        return $this->belongsTo(Checkout::class);
    }
}
