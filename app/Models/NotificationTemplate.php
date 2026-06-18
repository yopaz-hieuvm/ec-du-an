<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NotificationTemplate extends Model
{
    public const CODE_ORDER_PLACED = 'order_placed';

    public const CODE_ORDER_CONFIRMED = 'order_confirmed';

    public const CODE_ORDER_SHIPPED = 'order_shipped';

    public const CODE_ORDER_DELIVERED = 'order_delivered';

    public const CODE_ORDER_CANCELLATION_ALERT = 'order_cancellation_alert';

    public const CODE_ORDER_CANCELLED = 'order_cancelled';

    public const CODE_PAYMENT_SUCCESSFUL = 'payment_successful';

    public const CODE_PAYMENT_FAILED = 'payment_failed';

    public const CODE_REFUND_REQUEST_APPROVED = 'refund_request_approved';

    public const CODE_REFUND_REQUEST_REJECTED = 'refund_request_rejected';

    public const CODE_REFUND_SUCCESSFULLY_COMPLETED = 'refund_successfully_completed';

    public const CODE_REFUND_FAILED = 'refund_failed';

    public const CODE_PRICE_DROP_ALERT = 'price_drop_alert';

    public const CODE_FLASH_SALE_STARTING_SOON = 'flash_sale_starting_soon';

    public const CODE_NEW_REPLY_TO_YOUR_REVIEW = 'new_reply_to_your_review';

    public const CODE_ACCOUNT_VERIFICATION_REQUIRED = 'account_verification_required';

    public const CODE_PASSWORD_CHANGED = 'password_changed';

    public const CODE_SYSTEM_MAINTENANCE_NOTICE = 'system_maintenance_notice';

    protected $fillable = [
        'code',
        'title_en',
        'title_km',
        'content_en',
        'content_km',
    ];

    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class, 'template_id');
    }
}
