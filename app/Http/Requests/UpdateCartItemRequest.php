<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCartItemRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
            'is_selected' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * Retrieve the validated quantity payload.
     */
    public function quantity(): int
    {
        return (int) $this->validated('quantity');
    }

    /**
     * Retrieve selected flag when provided.
     */
    public function selected(): ?bool
    {
        if (! $this->has('is_selected')) {
            return null;
        }

        return (bool) $this->validated('is_selected');
    }
}
