<?php

namespace App\Http\Requests;

use App\Models\Contact;
use App\Models\UploadFile;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ContactRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $requestedLocale = $this->input('locale');
        $supportedLocales = config('localization.supported', []);
        if (is_string($requestedLocale) && in_array($requestedLocale, $supportedLocales, true)) {
            app()->setLocale($requestedLocale);
            $this->setLocale($requestedLocale);
        }

        $sellerOrderNumber = strtoupper(preg_replace('/\s+/', '', (string) $this->input('seller_order_number', '')));

        $this->merge([
            'seller_order_number' => $sellerOrderNumber ?: null,
        ]);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:50'],
            'email' => ['required', 'email', 'max:255'],
            'subject' => ['required', Rule::in(Contact::SUBJECT_OPTIONS)],
            'seller_order_number' => [
                'nullable',
                'string',
                'max:32',
                'exists:seller_orders,seller_order_number',
            ],
            'message' => ['required', 'string', 'min:10', 'max:2000'],
            'images' => ['array', 'max:3'],
            'images.*' => ['integer', 'exists:upload_files,id'],
            'file_id' => ['nullable', 'integer', 'exists:upload_files,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => __('validation.custom.name.required'),
            'name.min' => __('validation.custom.name.min'),
            'name.max' => __('validation.custom.name.max'),
            'email.required' => __('validation.custom.email.required'),
            'email.email' => __('validation.custom.email.email'),
            'subject.required' => __('validation.custom.subject.required'),
            'subject.in' => __('validation.custom.subject.in'),
            'seller_order_number.exists' => __('validation.custom.seller_order_number.exists'),
            'message.required' => __('validation.custom.message.required'),
            'message.min' => __('validation.custom.message.min'),
            'images.max' => __('validation.custom.contact_files.max'),
            'images.*.exists' => __('validation.custom.contact_files.invalid_format'),
            'file_id.exists' => __('validation.custom.contact_files.invalid_format'),
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $allowedMimes = [
                'image/jpeg',
                'image/jpg',
                'image/png',
                'image/webp',
                'application/pdf',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            ];

            $maxBytes = 5 * 1024 * 1024;
            $imageIds = array_filter($this->input('images', []));
            $documentId = $this->input('file_id');
            $allIds = array_values(array_filter(array_merge($imageIds, [$documentId])));

            if (empty($allIds)) {
                return;
            }

            $uploads = UploadFile::query()
                ->whereIn('id', $allIds)
                ->get()
                ->keyBy('id');

            foreach ($allIds as $fileId) {
                $file = $uploads->get($fileId);
                if (! $file) {
                    continue;
                }

                if ($file->size > $maxBytes) {
                    $validator->errors()->add('images', __('validation.custom.contact_files.too_large'));
                }

                if (! in_array(strtolower($file->mime), $allowedMimes, true)) {
                    $validator->errors()->add('images', __('validation.custom.contact_files.invalid_format'));
                }
            }
        });
    }
}
