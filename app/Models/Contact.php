<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Contact extends Model
{
    use HasFactory;

    /**
     * @var array<int, string>
     */
    public const SUBJECT_OPTIONS = [
        'Order issue',
        'Payment issue',
        'Delivery issue',
        'Refund / Return',
        'Product information',
        'Account issue',
        'Other',
    ];

    /**
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'subject',
        'seller_order_number',
        'message',
        'images',
        'file_id',
    ];

    /**
     * @var array<string, string>
     */
    protected $casts = [
        'images' => 'array',
    ];
}
