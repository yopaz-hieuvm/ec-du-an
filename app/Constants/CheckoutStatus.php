<?php
namespace App\Constants;

enum CheckoutStatus: string
{
    case PLACED = 'placed';
    case PACKAGING = 'packaging';
    case IN_DELIVERY = 'in_delivery';
    case DELIVERED = 'delivered';
    case CANCELLED = 'cancelled';

}