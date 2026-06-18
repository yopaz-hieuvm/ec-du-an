```mermaid
erDiagram

    BRANDS {
        bigint id PK
        string name
        string slug
    }

    SELLERS {
        bigint id PK
        string name
    }

    PRODUCTS {
        bigint id PK
        bigint seller_id FK
        bigint brand_id FK
        string name
        string slug
        string type
        bigint price
        int stock
    }

    PRODUCT_VARIANTS {
        bigint id PK
        bigint product_id FK
        string sku
        string name
        bigint price
        int stock
        bool is_default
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

    CATEGORIES {
        bigint id PK
        string name
        string slug
        bigint parent_id
    }

    PRODUCT_CATEGORIES {
        bigint product_id FK
        bigint category_id FK
        bool is_primary
    }

    FLASH_SALE_CAMPAIGNS {
        bigint id PK
        string name
        string slug
        timestamp start_at
        timestamp end_at
        string status
    }

    FLASH_SALE_ITEMS {
        bigint id PK
        bigint campaign_id FK
        bigint product_id FK
        bigint variant_id FK
        bigint flash_price
        int discount_percent
        int flash_quantity
    }

    FLASH_SALE_USER_LIMITS {
        bigint id PK
        bigint user_id FK
        bigint flash_sale_item_id FK
        int quantity
    }

    BRANDS ||--o{ PRODUCTS : labels
    SELLERS ||--o{ PRODUCTS : owns
    PRODUCTS ||--o{ PRODUCT_VARIANTS : has
    PRODUCT_VARIANTS ||--o{ VARIANT_IMAGES : images

    PRODUCTS ||--o{ PRODUCT_ATTRIBUTES : defines
    PRODUCT_ATTRIBUTES ||--o{ PRODUCT_ATTRIBUTE_VALUES : options
    PRODUCT_VARIANTS ||--o{ PRODUCT_VARIANT_VALUES : configured_with
    PRODUCT_ATTRIBUTE_VALUES ||--o{ PRODUCT_VARIANT_VALUES : used_in

    CATEGORIES ||--o{ PRODUCT_CATEGORIES : categorises
    PRODUCTS ||--o{ PRODUCT_CATEGORIES : categorized_in

    FLASH_SALE_CAMPAIGNS ||--o{ FLASH_SALE_ITEMS : includes
    PRODUCTS ||--o{ FLASH_SALE_ITEMS : discounted
    PRODUCT_VARIANTS ||--o{ FLASH_SALE_ITEMS : variant_price
    FLASH_SALE_ITEMS ||--o{ FLASH_SALE_USER_LIMITS : limits
```
