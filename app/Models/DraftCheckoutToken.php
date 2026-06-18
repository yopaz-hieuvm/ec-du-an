<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DraftCheckoutToken extends Model
{
    use HasFactory;

    protected $fillable = [
        'draft_checkout_id',
        'token',
        'expires_at',
        'used_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'used_at' => 'datetime',
    ];

    public function draftCheckout(): BelongsTo
    {
        return $this->belongsTo(DraftCheckout::class);
    }
}
