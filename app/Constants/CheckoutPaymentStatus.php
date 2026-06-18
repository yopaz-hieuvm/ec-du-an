<?php
namespace App\Constants;

enum CheckoutPaymentStatus: string
{
    case PENDING = 'pending';
    case PROCESSING = 'processing';
    case CANCELLED = 'cancelled';
    case COMPLETED = 'completed';
}
