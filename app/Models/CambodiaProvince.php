<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CambodiaProvince extends Model
{
    use HasFactory;

    protected $fillable = [
        'province_code',
        'province_en',
        'province_kh',
        'row_number',
    ];
}
