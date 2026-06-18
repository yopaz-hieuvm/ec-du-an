<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UploadFile extends Model
{
    use HasFactory;

    /**
     * @var array<int, string>
     */
    protected $fillable = [
        'context',
        'context_id',
        'type',
        'original_path',
        'processed_thumb_path',
        'processed_medium_path',
        'mime',
        'size',
        'status',
    ];
}
