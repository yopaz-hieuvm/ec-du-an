<?php

namespace App\Http\Requests;

use App\Models\SellerOrder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AccountOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => [
                'nullable',
                'string',
                Rule::in([
                    SellerOrder::STATUS_WAITING_PAYMENT,
                    SellerOrder::STATUS_WAITING_CONFIRMATION,
                    SellerOrder::STATUS_PACKAGING,
                    SellerOrder::STATUS_DELIVERING,
                    SellerOrder::STATUS_COMPLETED,
                    SellerOrder::STATUS_CANCELLED,
                    SellerOrder::STATUS_RETURNED,
                ]),
            ],
            'search' => ['nullable', 'string', 'max:255'],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    public function resolvedStatus(): string
    {
        return (string) ($this->validated('status') ?? SellerOrder::STATUS_WAITING_PAYMENT);
    }

    public function resolvedPage(): int
    {
        return (int) ($this->validated('page') ?? 1);
    }

    public function resolvedSearch(): string
    {
        return trim((string) ($this->validated('search') ?? ''));
    }
}
