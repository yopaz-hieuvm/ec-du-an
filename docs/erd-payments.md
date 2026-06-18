```mermaid
erDiagram

    CHECKOUTS {
        bigint id PK
        string checkout_number
        bigint user_id FK
        bigint subtotal
        bigint discount_total
        bigint shipping_total
        bigint total
        string status
        string currency
        datetime created_at
        datetime updated_at
    }

    PAYMENTS {
        bigint id PK
        bigint checkout_id FK
        string provider
        string method
        string transaction_id
        bigint amount
        string status
        json raw_request
        json raw_response
        datetime created_at
        datetime updated_at
    }

    PAYMENT_ALLOCATIONS {
        bigint id PK
        bigint payment_id FK
        bigint seller_order_id FK
        bigint amount
        datetime created_at
        datetime updated_at
    }

    REFUNDS {
        bigint id PK
        bigint payment_id FK
        string status
        bigint amount
        string reason
        json raw_response
        json meta
        datetime created_at
        datetime updated_at
    }

    REFUND_ITEMS {
        bigint id PK
        bigint refund_id FK
        bigint seller_order_id FK
        bigint seller_order_item_id FK
        bigint amount
        json meta
        datetime created_at
        datetime updated_at
    }

    SELLER_ORDERS {
        bigint id PK
        bigint checkout_id FK
        bigint user_id FK
        bigint seller_id FK
        string status
        string currency
        bigint total
        datetime created_at
        datetime updated_at
    }

    SELLER_ORDER_ITEMS {
        bigint id PK
        bigint seller_order_id FK
        bigint product_variant_id FK
        bigint amount
        int quantity
        datetime created_at
        datetime updated_at
    }

    CHECKOUTS ||--o{ PAYMENTS : collects
    PAYMENTS ||--o{ PAYMENT_ALLOCATIONS : allocates
    SELLER_ORDERS ||--o{ PAYMENT_ALLOCATIONS : receives

    PAYMENTS ||--o{ REFUNDS : refunded_by
    REFUNDS ||--o{ REFUND_ITEMS : details
    SELLER_ORDER_ITEMS ||--o{ REFUND_ITEMS : refunded_item

    CHECKOUTS ||--o{ SELLER_ORDERS : splits_into
    SELLER_ORDERS ||--o{ SELLER_ORDER_ITEMS : contains
```
