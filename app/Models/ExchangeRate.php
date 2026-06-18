<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExchangeRate extends Model
{
    /**
     * @var array<int, string>
     */
    protected $fillable = [
        'currency_code',
        'name',
        'rate',
        'is_active',
    ];

    /**
     * @var array<string, string>
     */
    protected $casts = [
        'rate' => 'float',
        'is_active' => 'boolean',
    ];
}
