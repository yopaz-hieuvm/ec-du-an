```mermaid
erDiagram

    %% Cart layer
    CARTS {
        bigint id PK
        bigint user_id FK
        uuid token
        string status
        string currency
        datetime created_at
        datetime updated_at
    }

    USERS {
        bigint id PK
        string name
        string email
        datetime created_at
        datetime updated_at
    }

    CART_ITEMS {
        bigint id PK
        bigint cart_id FK
        bigint product_id FK
        bigint product_variant_id FK
        int quantity
        boolean is_selected
        datetime created_at
        datetime updated_at
    }

    BRANDS {
        bigint id PK
        string name
        string slug
        datetime created_at
        datetime updated_at
    }

    CATEGORIES {
        bigint id PK
        string name
        string slug
        bigint parent_id
        datetime created_at
        datetime updated_at
    }

    CATEGORY_PRODUCT {
        bigint id PK
        bigint category_id FK
        bigint product_id FK
    }

    %% Draft checkout layer
    DRAFT_CHECKOUTS {
        bigint id PK
        string draft_type
        bigint user_id FK
        string token
        string status
        datetime expires_at
        datetime created_at
        datetime updated_at
    }

    DRAFT_CHECKOUT_ITEMS {
        bigint id PK
        bigint draft_checkout_id FK
        bigint product_id FK
        bigint variant_id FK
        bigint seller_id FK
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

    %% Checkout (payment) layer
    CHECKOUTS {
        bigint id PK
        string checkout_number
        bigint user_id FK
        string status
        string payment_status
        string currency
        bigint subtotal
        bigint discount_total
        bigint shipping_total
        bigint total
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

    %% Seller fulfillment layer
    SELLER_ORDERS {
        bigint id PK
        string seller_order_number
        bigint checkout_id FK
        bigint user_id FK
        bigint seller_id FK
        string status
        string currency
        bigint subtotal
        bigint discount_total
        bigint shipping_total
        bigint total
        string customer_name
        string customer_email
        string customer_phone
        string shipping_method
        text shipping_address
        json meta
        datetime created_at
        datetime updated_at
    }

    SELLER_ORDER_ITEMS {
        bigint id PK
        bigint seller_order_id FK
        bigint product_id FK
        bigint product_variant_id FK
        bigint seller_id FK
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

    SHIPMENTS {
        bigint id PK
        bigint seller_order_id FK
        string provider
        string service_code
        int fee
        string tracking_code
        string status
        json raw_request
        json raw_response
        datetime created_at
        datetime updated_at
    }

    SELLER_ORDER_STATUS_HISTORIES {
        bigint id PK
        bigint seller_order_id FK
        string status
        string note
        datetime created_at
        datetime updated_at
    }

    REFUNDS {
        bigint id PK
        bigint payment_id FK
        string reason
        string status
        bigint amount
        datetime created_at
        datetime updated_at
    }

    REFUND_ITEMS {
        bigint id PK
        bigint refund_id FK
        bigint seller_order_id FK
        bigint seller_order_item_id FK
        bigint amount
        datetime created_at
        datetime updated_at
    }

    %% Catalog entities
    SELLERS {
        bigint id PK
        string name
        datetime created_at
        datetime updated_at
    }

    PRODUCTS {
        bigint id PK
        bigint seller_id FK
        string name
        string slug
        string type
        bigint price
        bigint old_price
        int stock
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    PRODUCT_VARIANTS {
        bigint id PK
        bigint product_id FK
        string sku
        string name
        bigint price
        bigint old_price
        int stock
        boolean is_default
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    VARIANT_IMAGES {
        bigint id PK
        bigint product_variant_id FK
        string image_url
    }

    PRODUCT_ATTRIBUTES {
        bigint id PK
        bigint product_id FK
        string name
        string code
    }

    PRODUCT_ATTRIBUTE_VALUES {
        bigint id PK
        bigint product_attribute_id FK
        string value
        string hex_code
        string image_url
    }

    PRODUCT_VARIANT_VALUES {
        bigint id PK
        bigint product_variant_id FK
        bigint product_attribute_value_id FK
    }

    FEATURED_PRODUCTS {
        bigint id PK
        bigint product_id FK
        datetime created_at
        datetime updated_at
    }

    TESTIMONIALS {
        bigint id PK
        string author
        string content
        datetime created_at
        datetime updated_at
    }

    EXCHANGE_RATES {
        bigint id PK
        string from_currency
        string to_currency
        decimal rate
        datetime created_at
        datetime updated_at
    }

    FLASH_SALE_CAMPAIGNS {
        bigint id PK
        string name
        string slug
        timestamp start_at
        timestamp end_at
        string status
        string discount_type
        int discount_value
    }

    FLASH_SALE_ITEMS {
        bigint id PK
        bigint campaign_id FK
        bigint product_id FK
        bigint variant_id FK
        int flash_price
        int discount_percent
        int flash_quantity
        int sold_quantity
        int limit_per_user
    }

    FLASH_SALE_USER_LIMITS {
        bigint id PK
        bigint user_id FK
        bigint flash_sale_item_id FK
        int quantity
    }

    COMPARE_LISTS {
        bigint id PK
        bigint user_id FK
        string token
        datetime created_at
        datetime updated_at
    }

    COMPARE_ITEMS {
        bigint id PK
        bigint compare_list_id FK
        bigint product_variant_id FK
        datetime created_at
        datetime updated_at
    }

    WISHLISTS {
        bigint id PK
        bigint user_id FK
        string token
        datetime created_at
        datetime updated_at
    }

    WISHLIST_ITEMS {
        bigint id PK
        bigint wishlist_id FK
        bigint product_variant_id FK
        datetime created_at
        datetime updated_at
    }

    VARIANT_IMAGES ||--|| PRODUCT_VARIANTS : belongs_to
    PRODUCTS ||--o{ PRODUCT_VARIANTS : has
    PRODUCTS ||--o{ PRODUCT_ATTRIBUTES : defines
    PRODUCT_ATTRIBUTES ||--o{ PRODUCT_ATTRIBUTE_VALUES : provides
    PRODUCT_VARIANTS ||--o{ PRODUCT_VARIANT_VALUES : holds
    PRODUCT_ATTRIBUTE_VALUES ||--o{ PRODUCT_VARIANT_VALUES : linked
    PRODUCTS ||--o{ CATEGORY_PRODUCT : categorised_in
    CATEGORIES ||--o{ CATEGORY_PRODUCT : categorises
    PRODUCTS ||--o{ FEATURED_PRODUCTS : highlighted
    SELLERS ||--o{ PRODUCTS : owns
    BRANDS ||--o{ PRODUCTS : labels
    SELLERS ||--o{ SELLER_ORDERS : receives

    FLASH_SALE_CAMPAIGNS ||--o{ FLASH_SALE_ITEMS : includes
    PRODUCTS ||--o{ FLASH_SALE_ITEMS : discounted
    PRODUCT_VARIANTS ||--o{ FLASH_SALE_ITEMS : optional_variant
    FLASH_SALE_ITEMS ||--o{ FLASH_SALE_USER_LIMITS : limits
    USERS ||--o{ FLASH_SALE_USER_LIMITS : consumes

    USERS ||--o{ CARTS : owns
    USERS ||--o{ WISHLISTS : tracks
    WISHLISTS ||--o{ WISHLIST_ITEMS : contains

    USERS ||--o{ COMPARE_LISTS : owns
    COMPARE_LISTS ||--o{ COMPARE_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ COMPARE_ITEMS : compared

    USERS ||--o{ EXCHANGE_RATES : manages

    CHECKOUTS ||--|| CHECKOUT_ADDRESSES : has
    CHECKOUTS ||--o{ SELLER_ORDERS : splits_into
    SELLER_ORDERS ||--o{ SELLER_ORDER_ITEMS : contains
    SELLER_ORDERS ||--o{ SHIPMENTS : fulfills
    SELLER_ORDERS ||--o{ SELLER_ORDER_STATUS_HISTORIES : history

    PAYMENTS ||--o{ PAYMENT_ALLOCATIONS : allocates
    SELLER_ORDERS ||--o{ PAYMENT_ALLOCATIONS : receives
    PAYMENTS ||--o{ REFUNDS : refunded_by
    REFUNDS ||--o{ REFUND_ITEMS : details
    SELLER_ORDER_ITEMS ||--o{ REFUND_ITEMS : refunded_item

    DRAFT_CHECKOUTS ||--o{ DRAFT_CHECKOUT_ITEMS : snapshots
    DRAFT_CHECKOUTS ||--o{ DRAFT_CHECKOUT_TOKENS : issues

    CARTS ||--o{ CART_ITEMS : contains

    %% Relationships
    CARTS ||--o{ CART_ITEMS : contains
    DRAFT_CHECKOUTS ||--o{ DRAFT_CHECKOUT_ITEMS : snapshots
    DRAFT_CHECKOUTS ||--o{ DRAFT_CHECKOUT_TOKENS : issues

    CHECKOUTS ||--o{ SELLER_ORDERS : splits_into
    SELLER_ORDERS ||--o{ SELLER_ORDER_ITEMS : contains
    SELLER_ORDERS ||--o{ SHIPMENTS : fulfills

    CHECKOUTS ||--o{ PAYMENTS : collects
    PAYMENTS ||--o{ PAYMENT_ALLOCATIONS : allocates
    SELLER_ORDERS ||--o{ PAYMENT_ALLOCATIONS : receives

    CHECKOUTS ||--|| CHECKOUT_ADDRESSES : has
```
