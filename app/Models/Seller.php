<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Seller extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'shop_name',
        'name',
        'phone',
        'address',
        'status',
        'image_url',
        'rate',
        'content',
        'description',
        'description_km',
        'reviews_count',
    ];

    protected $casts = [
        'status' => 'string',
        'rate' => 'float',
    ];

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'seller_id');
    }
}
