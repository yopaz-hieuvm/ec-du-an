<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UiTranslation extends Model
{
    use HasFactory;

    protected $fillable = [
        'translation_key',
        'en',
        'km',
        'created_by',
        'updated_by',
    ];
}
