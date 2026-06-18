```mermaid
erDiagram

    USERS {
        bigint id PK
        string name
        string email
        datetime created_at
        datetime updated_at
    }

    CARTS {
        bigint id PK
        bigint user_id FK
        uuid token
        string status
        string currency
        datetime created_at
        datetime updated_at
    }

    CART_ITEMS {
        bigint id PK
        bigint cart_id FK
        bigint product_variant_id FK
        int quantity
        boolean is_selected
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

    USERS ||--o{ CARTS : owns
    CARTS ||--o{ CART_ITEMS : contains

    USERS ||--o{ WISHLISTS : tracks
    WISHLISTS ||--o{ WISHLIST_ITEMS : contains

    USERS ||--o{ COMPARE_LISTS : owns
    COMPARE_LISTS ||--o{ COMPARE_ITEMS : contains
```
