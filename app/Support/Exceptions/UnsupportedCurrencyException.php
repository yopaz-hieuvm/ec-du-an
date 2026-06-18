<?php

namespace App\Support\Exceptions;

use DomainException;

class UnsupportedCurrencyException extends DomainException
{
    public function __construct(public readonly string $currency)
    {
        parent::__construct("Unsupported currency: {$currency}");
    }
}
