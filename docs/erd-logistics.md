```mermaid
erDiagram

    SELLER_ORDERS {
        bigint id PK
        string seller_order_number
        bigint checkout_id FK
        bigint seller_id FK
        bigint user_id FK
        string status
        bigint shipping_total
        datetime created_at
        datetime updated_at
    }

    SHIPMENTS {
        bigint id PK
        bigint seller_order_id FK
        string provider
        string service_code
        bigint fee
        string tracking_code
        string status
        json raw_request
        json raw_response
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

    SELLER_ORDERS ||--o{ SHIPMENTS : fulfills
    SELLER_ORDERS ||--o{ SELLER_ORDER_STATUS_HISTORIES : tracks
    SELLER_ORDERS ||--|| CHECKOUT_ADDRESSES : ships_to
```
