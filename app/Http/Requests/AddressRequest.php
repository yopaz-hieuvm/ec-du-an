<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AddressRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:50'],
            'phone_country_code' => ['nullable', 'string', 'max:10'],
            'country' => ['nullable', 'string', 'max:5'],
            'city' => ['required', 'string', 'max:255'],
            'district' => ['required', 'string', 'max:255'],
            'precinct' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:255'],
            'full_address' => ['nullable', 'string'],
            'type' => ['nullable', 'in:home,office'],
            'is_default' => ['boolean'],
            'province_id' => ['nullable', 'integer', 'exists:cambodia_provinces,id'],
            'district_id' => ['nullable', 'integer', 'exists:cambodia_districts,id'],
            'commune_id' => ['nullable', 'integer', 'exists:cambodia_communes,id'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'is_default' => (bool) $this->boolean('is_default'),
        ]);
    }

    public function messages(): array
    {
        $invalidEmailMessage = __('validation.custom.email.email');
        if ($invalidEmailMessage === 'validation.custom.email.email') {
            $invalidEmailMessage = 'Invalid email address format.';
        }

        return [
            'email.email' => $invalidEmailMessage,
        ];
    }
}
