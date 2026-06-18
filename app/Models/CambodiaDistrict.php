<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CambodiaDistrict extends Model
{
    use HasFactory;

    protected $fillable = [
        'province_id',
        'province_code',
        'district_code',
        'district_en',
        'district_kh',
        'row_number',
    ];

    public function province()
    {
        return $this->belongsTo(CambodiaProvince::class);
    }
}
