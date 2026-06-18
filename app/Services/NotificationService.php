<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Collection;

/**
 * Central place to handle notification business logic.
 *
 * Methods are pre-declared per notification template code for future implementation.
 */
class NotificationService
{
    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function orderPlaced(User|array|Collection $recipients, string $orderId, ?string $link = null): void
    {
        // TODO: fill template "order_placed" with $orderId, persist notifications for $recipients, and optionally attach $link
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function orderConfirmed(User|array|Collection $recipients, string $orderId, ?string $link = null): void
    {
        // TODO: template "order_confirmed"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function orderShipped(User|array|Collection $recipients, string $orderId, ?string $link = null): void
    {
        // TODO: template "order_shipped"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function orderDelivered(User|array|Collection $recipients, string $orderId, ?string $link = null): void
    {
        // TODO: template "order_delivered"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function orderCancellationAlert(User|array|Collection $recipients, string $orderId, string $deadline, ?string $link = null): void
    {
        // TODO: template "order_cancellation_alert" with {{order_cancel_at}} = $deadline
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function orderCancelled(User|array|Collection $recipients, string $orderId, ?string $link = null): void
    {
        // TODO: template "order_cancelled"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function paymentSuccessful(User|array|Collection $recipients, string $orderId, string $paymentMethod, ?string $link = null): void
    {
        // TODO: template "payment_successful"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function paymentFailed(User|array|Collection $recipients, string $orderId, string $paymentMethod, ?string $link = null): void
    {
        // TODO: template "payment_failed"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function refundRequestApproved(User|array|Collection $recipients, string $requestId, string $amount, string $businessDays, ?string $link = null): void
    {
        // TODO: template "refund_request_approved" ({{amount}}, {{bussiness_days}})
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function refundRequestRejected(User|array|Collection $recipients, string $requestId, string $orderId, ?string $link = null): void
    {
        // TODO: template "refund_request_rejected"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function refundSuccessfullyCompleted(User|array|Collection $recipients, string $amount, string $paymentMethod, ?string $link = null): void
    {
        // TODO: template "refund_successfully_completed"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function refundFailed(User|array|Collection $recipients, string $amount, ?string $link = null): void
    {
        // TODO: template "refund_failed"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function priceDropAlert(User|array|Collection $recipients, string $productName, string $oldPrice, string $newPrice, ?string $link = null): void
    {
        // TODO: template "price_drop_alert"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function flashSaleStartingSoon(User|array|Collection $recipients, ?string $link = null): void
    {
        // TODO: template "flash_sale_starting_soon"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function newReplyToYourReview(User|array|Collection $recipients, string $shopName, string $productName, ?string $link = null): void
    {
        // TODO: template "new_reply_to_your_review"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function accountVerificationRequired(User|array|Collection $recipients, ?string $link = null): void
    {
        // TODO: template "account_verification_required"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function passwordChanged(User|array|Collection $recipients, ?string $link = null): void
    {
        // TODO: template "password_changed"
    }

    /**
     * @param  User|array<int, User>|Collection<int, User>  $recipients
     */
    public function systemMaintenanceNotice(User|array|Collection $recipients, string $startTime, string $endTime, ?string $link = null): void
    {
        // TODO: template "system_maintenance_notice"
    }
}
