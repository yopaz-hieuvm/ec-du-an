<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompleteCheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_email' => ['nullable', 'email', 'max:255'],
            'customer_phone' => ['required', 'string', 'max:50'],
            'customer_address' => ['required', 'string', 'max:500'],
            'shipping_method' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
            'shipping_total' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
