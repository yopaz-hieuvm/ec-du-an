<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AddToCartRequest extends FormRequest
{
    /**
     * Determine if the user is authorized.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Validation rules for adding an item to the cart.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'quantity' => ['sometimes', 'integer', 'min:1', 'max:99'],
        ];
    }

    /**
     * Retrieve the requested quantity with a sane default.
     */
    public function quantity(): int
    {
        $payload = $this->validated();

        return (int) ($payload['quantity'] ?? 1);
    }
}
