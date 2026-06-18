<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MarketingBannerItem extends Model
{
    use HasFactory;

    public const STATUS_ACTIVE = 'active';

    public const STATUS_INACTIVE = 'inactive';

    /**
     * @var array<int, string>
     */
    protected $fillable = [
        'banner_id',
        'upload_file_id',
        'title',
        'subtitle',
        'link_url',
        'open_in_new_tab',
        'sort_order',
        'status',
    ];

    /**
     * @var array<string, string>
     */
    protected $casts = [
        'open_in_new_tab' => 'boolean',
    ];

    /**
     * Item belongs to a marketing banner.
     */
    public function banner(): BelongsTo
    {
        return $this->belongsTo(MarketingBanner::class, 'banner_id');
    }

    /**
     * Item references an uploaded asset.
     */
    public function uploadFile(): BelongsTo
    {
        return $this->belongsTo(UploadFile::class, 'upload_file_id');
    }
}
