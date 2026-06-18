<?php

return [
    'custom' => [
        'name' => [
            'required' => 'The full name field is required.',
            'min' => 'Full name must be at least 2 characters.',
            'max' => 'Full name may not be greater than 50 characters.',
        ],
        'email' => [
            'required' => 'The email address field is required.',
            'email' => 'Invalid email address format.',
        ],
        'subject' => [
            'required' => 'Please select a subject.',
            'in' => 'Please select a subject.',
        ],
        'seller_order_number' => [
            'exists' => 'Order ID not found. Please check your order history.',
        ],
        'message' => [
            'required' => 'The message field is required.',
            'min' => 'Message is too short. Minimum 10 characters required.',
        ],
        'contact_files' => [
            'too_large' => 'File is too large. Maximum size allowed is 5MB.',
            'invalid_format' => 'Invalid file format. Please upload JPG, PNG, PDF or DOCX.',
            'max' => 'You can upload up to 3 files.',
        ],
    ],
    'attributes' => [
        'name' => 'full name',
    ],
];
