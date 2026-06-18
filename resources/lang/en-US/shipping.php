<?php

return [
    'status' => [
        'ordered' => [
            'label' => 'Order placed',
            'description' => 'The order has been placed',
        ],
        'payment_confirmed' => [
            'label' => 'Payment confirmed',
            'description' => 'Payment has been confirmed',
        ],
        'packaging' => [
            'label' => 'Packaging',
            'description' => 'Order is being prepared',
        ],
        'ready_to_ship' => [
            'label' => 'Ready to ship',
            'description' => 'Packed and ready for shipment',
        ],
        'handover' => [
            'label' => 'Handover to carrier',
            'description' => 'Parcel handed over to shipping carrier',
        ],
        'delivering' => [
            'label' => 'Delivering',
            'description' => 'Out for delivery',
        ],
        'delivered' => [
            'label' => 'Delivered',
            'description' => 'Parcel delivered successfully',
        ],
        'waiting_payment' => [
            'label' => 'Waiting for payment',
            'description' => 'Awaiting payment',
        ],
        'waiting_confirmation' => [
            'label' => 'Waiting for confirmation',
            'description' => 'Seller is reviewing the order',
        ],
        'cancellation_requested' => [
            'label' => 'Cancellation requested',
            'description' => 'Customer requested cancellation',
        ],
        'cancelled' => [
            'label' => 'Cancelled',
            'description' => 'Order cancelled and refunded',
        ],
        'return_initiated' => [
            'label' => 'Return initiated',
            'description' => 'Customer requested return',
        ],
        'returned' => [
            'label' => 'Returned',
            'description' => 'Item returned and refunded',
        ],
    ],
];