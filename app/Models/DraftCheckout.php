<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DraftCheckout extends Model
{
    use HasFactory;

    protected $fillable = [
        'draft_type',
        'user_id',
        'token',
        'status',
        'base_currency',
        'preview_grand_total_base',
        'preview_display_currency',
        'preview_display_exchange_rate',
        'preview_display_grand_total',
        'expires_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'preview_grand_total_base' => 'integer',
        'preview_display_exchange_rate' => 'float',
        'preview_display_grand_total' => 'float',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(DraftCheckoutItem::class);
    }

    public function tokens(): HasMany
    {
        return $this->hasMany(DraftCheckoutToken::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
