<?php

namespace App\Constants;

enum ShippingServiceType: string
{
    case FAKE = 'fake';
    case VIETTEL_POST = 'viettelpost';
}
