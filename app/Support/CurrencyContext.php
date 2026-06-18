<?php

namespace App\Support;

class CurrencyContext
{
    public function __construct(public readonly string $displayCurrency) {}
}
