<?php
namespace App\Constants;

enum OrderStatus: string
{
    case PENDING = 'pending';

    case ORDERED = 'ordered';
    case PAYMENT_CONFIRMED = 'payment_confirmed';
    case PACKAGING = 'packaging';
    case READY_TO_SHIP = 'ready_to_ship';
    case HANDOVER = 'handover';
    case DELIVERING = 'delivering';
    case DELIVERED = 'delivered';
    case UN_DELIVERED = 'undelivered';
    case WAITING_PAYMENT = 'waiting_payment';
    case WAITING_CONFIRMATION = 'waiting_confirmation';
    case CANCELLATION_REQUESTED = 'cancellation_requested';
    case CANCELLED = 'cancelled';
    case RETURN_INITIATED = 'return_initiated';
    case RETURNING = 'returning';
    case RETURNED = 'returned';
    case UNKNOWN = 'unknown';

    public function meta(): array
    {
        return match ($this) {
            self::UNKNOWN => [
                'code' => 'unknown',
                'orderCodeVTP' => [],
                'labelEn' => 'unknown',
                'labelKh' => 'មិនស្គាល់',
                'description' => 'unknown',
            ],
            self::PENDING => [
                'code' => 'pending',
                'orderCodeVTP' => [],
                'labelEn' => 'pending',
                'labelKh' => 'កំពុងរង់ចាំ',
                'description' => 'The order has been pending',
            ],
            self::ORDERED => [
                'code' => 'ordered',
                'orderCodeVTP' => [],
                'labelEn' => 'Order placed',
                'labelKh' => 'ការបញ្ជាទិញត្រូវបានដាក់',
                'description' => 'The order has been placed',
            ],

            self::PAYMENT_CONFIRMED => [
                'code' => 'payment_confirmed',
                'orderCodeVTP' => [],
                'labelEn' => 'Payment confirmed',
                'labelKh' => 'ការទូទាត់ត្រូវបានបញ្ជាក់',
                'description' => 'Payment has been confirmed',
            ],

            self::PACKAGING => [
                'code' => 'packaging',
                'orderCodeVTP' => [110, 120, 200, 220, 230, 301],
                'labelEn' => 'Packaging',
                'labelKh' => 'កំពុងខ្ចប់',
                'description' => 'Order is being prepared',
            ],
            self::READY_TO_SHIP => [
                'code' => 'ready_to_ship',
                'orderCodeVTP' => [210, 300, 302],
                'labelEn' => 'Ready to ship',
                'labelKh' => 'រួចរាល់សម្រាប់ដឹកជញ្ជូន',
                'description' => 'Packed and ready for shipment',
            ],

            self::HANDOVER => [
                'code' => 'handover',
                'orderCodeVTP' => [306, 309],
                'labelEn' => 'Handover to carrier',
                'labelKh' => 'ប្រគល់ឲ្យក្រុមហ៊ុនដឹកជញ្ជូន',
                'description' => 'Parcel handed over to carrier',
            ],

            self::DELIVERING => [
                'code' => 'delivering',
                'orderCodeVTP' => [402, 420],
                'labelEn' => 'Delivering',
                'labelKh' => 'កំពុងដឹកជញ្ជូន',
                'description' => 'Out for delivery',
            ],

            self::DELIVERED => [
                'code' => 'delivered',
                'orderCodeVTP' => [410],
                'labelEn' => 'Delivered',
                'labelKh' => 'ដឹកជញ្ជូនរួច',
                'description' => 'Delivered successfully',
            ],
            self::UN_DELIVERED => [
                'code' => 'undelivered',
                'orderCodeVTP' => [430],
                'labelEn' => 'Undelivered',
                'labelKh' => 'មិនអាចដឹកជញ្ជូនបាន',
                'description' => 'Delivered fail',
            ],
            self::WAITING_PAYMENT => [
                'code' => 'waiting_payment',
                'orderCodeVTP' => [],
                'labelEn' => 'Waiting payment',
                'labelKh' => 'កំពុងរង់ចាំការទូទាត់',
                'description' => 'Waiting for payment',
            ],

            self::WAITING_CONFIRMATION => [
                'code' => 'waiting_confirmation',
                'orderCodeVTP' => [],
                'labelEn' => 'Waiting confirmation',
                'labelKh' => 'កំពុងរង់ចាំការបញ្ជាក់',
                'description' => 'Waiting for seller confirmation',
            ],

            self::CANCELLATION_REQUESTED => [
                'code' => 'cancellation_requested',
                'orderCodeVTP' => [],
                'labelEn' => 'Cancellation requested',
                'labelKh' => 'បានស្នើសុំលុបចោល',
                'description' => 'Customer requested cancellation',
            ],

            self::CANCELLED => [
                'code' => 'cancelled',
                'orderCodeVTP' => [201],
                'labelEn' => 'Cancelled',
                'labelKh' => 'បានលុបចោល',
                'description' => 'Order cancelled',
            ],
            self::RETURN_INITIATED => [
                'code' => 'return_initiated',
                'orderCodeVTP' => [460, 540, 530, 470, 471],
                'labelEn' => 'Return initiated',
                'labelKh' => 'បានចាប់ផ្តើមត្រឡប់',
                'description' => 'Return requested',
            ],
            self::RETURNING => [
                'code' => 'returning',
                'orderCodeVTP' => [500, 512],
                'labelEn' => 'Returning to sender',
                'labelKh' => 'កំពុងបញ្ជូនត្រឡប់ទៅអ្នកផ្ញើ',
                'description' => 'Returning to sender',
            ],
            self::RETURNED => [
                'code' => 'returned',
                'orderCodeVTP' => [520],
                'labelEn' => 'Returned',
                'labelKh' => 'បានត្រឡប់រួច',
                'description' => 'Returned successfully',
            ],
        };
    }
}