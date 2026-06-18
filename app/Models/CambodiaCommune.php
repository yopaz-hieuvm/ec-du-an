<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CambodiaCommune extends Model
{
    use HasFactory;

    protected $fillable = [
        'province_id',
        'district_id',
        'province_code',
        'district_code',
        'commune_code',
        'commune_en',
        'commune_kh',
        'row_number',
    ];

    public function province()
    {
        return $this->belongsTo(CambodiaProvince::class);
    }

    public function district()
    {
        return $this->belongsTo(CambodiaDistrict::class);
    }

    public function villages()
    {
        return $this->hasMany(CambodiaVillage::class);
    }
}
