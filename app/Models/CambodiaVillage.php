<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CambodiaVillage extends Model
{
    protected $fillable = [
        'province_id',
        'district_id',
        'commune_id',
        'province_code',
        'district_code',
        'commune_code',
        'village_code',
        'village_en',
        'village_kh',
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

    public function commune()
    {
        return $this->belongsTo(CambodiaCommune::class);
    }
}
