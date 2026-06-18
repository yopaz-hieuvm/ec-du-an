```mermaid
erDiagram

    %% =========================
    %% CART LAYER
    %% =========================
    CARTS {
        bigint id PK
        bigint user_id
        string token
        string status "open | merged | abandoned"
        string currency
        datetime created_at
        datetime updated_at
    }

    CART_ITEMS {
        bigint id PK
        bigint cart_id FK
        bigint product_id
        bigint variant_id
        int quantity
        boolean is_selected
        datetime created_at
        datetime updated_at
    }

    %% =========================
    %% CUSTOMER ADDRESSES
    %% =========================
    USER_ADDRESSES {
        bigint id PK
        bigint user_id FK
        string label
        string contact_name
        string phone
        string phone_country_code
        string email
        bigint province_id
        string province_code
        string province_name
        bigint district_id
        string district_code
        string district_name
        bigint commune_id
        string commune_code
        string commune_name
        string address_line
        string country
        boolean is_default
        datetime created_at
        datetime updated_at
    }

    %% =========================
    %% DRAFT CHECKOUT LAYER
    %% =========================
    DRAFT_CHECKOUTS {
        bigint id PK
        string draft_type "cart | instant"
        bigint user_id
        string token
        string status "active | checked_out | expired"
        datetime expires_at
        datetime created_at
        datetime updated_at
    }

    DRAFT_CHECKOUT_ITEMS {
        bigint id PK
        bigint draft_checkout_id FK
        bigint product_id
        bigint variant_id
        bigint seller_id
        int qty
        bigint unit_price
        bigint discount_amount
        bigint line_total
        json product_snapshot
        datetime created_at
        datetime updated_at
    }

    DRAFT_CHECKOUT_TOKENS {
        bigint id PK
        bigint draft_checkout_id FK
        string token
        datetime expires_at
        datetime used_at
        datetime created_at
        datetime updated_at
    }

    %% =========================
    %% CHECKOUT (PAYMENT) LAYER
    %% =========================
    CHECKOUTS {
        bigint id PK
        string checkout_number
        bigint user_id FK
        string currency
        bigint subtotal
        bigint discount_total
        bigint shipping_total
        bigint total
        string status "draft | placed | paid | completed | cancelled"
        json meta
        datetime created_at
        datetime updated_at
    }

    CHECKOUT_ADDRESSES {
        bigint id PK
        bigint checkout_id FK
        bigint province_id
        string province_name
        bigint district_id
        string district_name
        bigint commune_id
        string commune_name
        string address_line
        string country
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
        string status "pending | qr | redirect | succeeded | failed"
        json raw_request
        json raw_response
        datetime created_at
        datetime updated_at
    }

    %% =========================
    %% SELLER FULFILLMENT LAYER
    %% =========================
    SELLER_ORDERS {
        bigint id PK
        string seller_order_number
        bigint checkout_id FK
        bigint user_id
        bigint seller_id
        string status
        string currency
        bigint subtotal
        bigint discount_total
        bigint shipping_total
        bigint total
        string shipping_method
        json shipping_address
        string customer_name
        string customer_email
        string customer_phone
        json meta
        datetime created_at
        datetime updated_at
    }

    SELLER_ORDER_ITEMS {
        bigint id PK
        bigint seller_order_id FK
        bigint product_id
        bigint product_variant_id
        bigint seller_id
        string sku
        string name
        bigint price
        int quantity
        bigint line_total
        string image_url
        json meta
        datetime created_at
        datetime updated_at
    }

    %% =========================
    %% PAYMENT & ACCOUNTING LAYER
    %% =========================
    PAYMENT_ALLOCATIONS {
        bigint id PK
        bigint seller_order_id FK
        bigint payment_id FK
        bigint amount
        datetime created_at
        datetime updated_at
    }

    REFUNDS {
        bigint id PK
        bigint payment_id FK
        bigint amount
        string reason
        string status "pending | processing | succeeded | failed"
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

    SELLER_ORDER_STATUS_HISTORIES {
        bigint id PK
        bigint seller_order_id FK
        string status
        string label
        string description
        timestamp happened_at
        json meta
        datetime created_at
        datetime updated_at
    }

    %% =========================
    %% RELATIONSHIPS
    %% =========================

    DRAFT_CHECKOUTS ||--o{ DRAFT_CHECKOUT_ITEMS : contains
    DRAFT_CHECKOUTS ||--o{ DRAFT_CHECKOUT_TOKENS : issues

    CHECKOUTS ||--o{ SELLER_ORDERS : splits_into
    SELLER_ORDERS ||--o{ SELLER_ORDER_ITEMS : contains
    SELLER_ORDERS ||--o{ SELLER_ORDER_STATUS_HISTORIES : history

    CHECKOUTS ||--o{ PAYMENTS : initiates
    PAYMENTS ||--o{ PAYMENT_ALLOCATIONS : allocates
    SELLER_ORDERS ||--o{ PAYMENT_ALLOCATIONS : receives

    PAYMENTS ||--o{ REFUNDS : refunded_by
    REFUNDS ||--o{ REFUND_ITEMS : details
    SELLER_ORDER_ITEMS ||--o{ REFUND_ITEMS : refunded_item

    CARTS ||--o{ CART_ITEMS : contains
    CHECKOUTS ||--|| CHECKOUT_ADDRESSES : ships_to

    %% Logical (non-FK) relationships
    CART_ITEMS }o--|| DRAFT_CHECKOUTS : "copied_into (snapshot)"
    DRAFT_CHECKOUTS ||--|| CHECKOUTS : "materializes_into"
```
