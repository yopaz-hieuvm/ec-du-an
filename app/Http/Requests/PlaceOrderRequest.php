<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PlaceOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $supportedPaymentMethods = implode(',', config('payment.supported', ['cod', 'khqr', 'emoney']));
        $registering = $this->boolean('customer.register_account');
        $isPlaceOrder = $this->routeIs('api.orders.place');
        $isPreview = $this->routeIs('api.orders.preview');
        $passwordRules = $isPreview
            ? ['nullable', 'string']
            : [
                Rule::requiredIf($registering && $isPlaceOrder),
                'nullable',
                'string',
                'min:8',
                'confirmed',
            ];
        $passwordConfirmationRules = $isPreview
            ? ['nullable', 'string']
            : [
                Rule::requiredIf($registering && $isPlaceOrder),
                'nullable',
                'string',
                'min:8',
            ];

        return [
            'items' => ['required', 'array', 'min:1'],
            'items.*.variant_id' => ['required', 'integer', 'exists:product_variants,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],

            'cart_item_ids' => ['sometimes', 'array'],
            'cart_item_ids.*' => ['integer', 'exists:cart_items,id'],

            'customer' => ['required', 'array'],
            'customer.type' => ['required', 'in:guest,user'],
            'customer.name' => ['required', 'string', 'max:255'],
            'customer.phone' => ['required', 'string', 'max:50'],
            'customer.phone_country_code' => ['nullable', 'string', 'max:10'],
            'customer.email' => [
                Rule::requiredIf($registering && $isPlaceOrder),
                'nullable',
                'email',
                'max:255',
            ],
            'customer.register_account' => ['nullable', 'boolean'],
            'customer.register_password' => $passwordRules,
            'customer.register_password_confirmation' => $passwordConfirmationRules,

            'shipping_address' => ['required', 'array'],
            // 'shipping_address.province_id' => ['required', 'integer', 'exists:cambodia_provinces,id'],
            // 'shipping_address.district_id' => ['required', 'integer', 'exists:cambodia_districts,id'],
            // 'shipping_address.commune_id' => ['required', 'integer', 'exists:cambodia_communes,id'],
            'shipping_address.province_id' => ['required', 'integer'],
            'shipping_address.district_id' => ['required', 'integer'],
            'shipping_address.commune_id' => ['required', 'integer'],
            'shipping_address.province_code' => ['required', 'string'],
            'shipping_address.district_code' => ['required', 'string'],
            'shipping_address.commune_code' => ['required', 'string'],
            'shipping_address.province' => ['required', 'string'],
            'shipping_address.district' => ['required', 'string'],
            'shipping_address.commune' => ['required', 'string'],
            'shipping_address.address_line' => ['required', 'string', 'max:255'],
            'shipping_address.country' => ['nullable', 'string', 'max:10'],
            'shipping_address.post_office' => ['nullable', 'string', 'max:255'],
            'shipping' => ['required', 'array'],
            'shipping.method' => ['required', 'string', 'max:100'],
            'shipping.provider' => ['required', 'string', 'max:100'],
            'shipping.service_code' => ['nullable', 'string', 'max:100'],

            'payment' => ['required', 'array'],
            'payment.method' => ['required', 'in:' . $supportedPaymentMethods],
            'payment.return_url' => ['nullable', 'url'],
            'payment.cancel_url' => ['nullable', 'url'],

            'price_checksum' => ['nullable', 'string', 'size:64'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $data = $this->all();
            $address = $data['shipping_address'] ?? [];

            $provinceId = $address['province_id'] ?? null;
            $districtId = $address['district_id'] ?? null;
            $communeId = $address['commune_id'] ?? null;
            // if ($provinceId && $districtId && !\App\Models\CambodiaDistrict::where('id', $districtId)->where('province_id', $provinceId)->exists()) {
            //     $validator->errors()->add('shipping_address.district_id', 'District does not belong to province.');
            // }

            // if ($districtId && $communeId && !\App\Models\CambodiaCommune::where('id', $communeId)->where('district_id', $districtId)->exists()) {
            //     $validator->errors()->add('shipping_address.commune_id', 'Commune does not belong to district.');
            // }
        });
    }
}
