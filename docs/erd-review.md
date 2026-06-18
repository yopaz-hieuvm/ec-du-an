```mermaid
erDiagram

    USERS {
        bigint id PK
        string name
        string email
        datetime created_at
        datetime updated_at
    }

    PRODUCTS {
        bigint id PK
        bigint seller_id
        string name
        string slug
        datetime created_at
        datetime updated_at
    }

    PRODUCT_VARIANTS {
        bigint id PK
        bigint product_id FK
        string sku
        string name
        bigint price
        bigint final_price "helper-derived"
        string image_url
        datetime created_at
        datetime updated_at
    }

    REVIEWS {
        bigint id PK
        bigint product_id FK
        bigint product_variant_id FK
        bigint user_id FK
        smallint rating "1-5"
        text content
        json gallery "upload_files.id list"
        bigint video_id FK "upload_files.id"
        int like_count "denormalized from REVIEW_LIKES"
        string status "pending | published | hidden"
        boolean has_image 
        datetime published_at
        datetime created_at
        datetime updated_at
    }

    REVIEW_LIKES {
        bigint id PK
        bigint review_id FK
        bigint user_id FK
        datetime created_at
    }

    USERS ||--o{ REVIEWS : writes
    PRODUCTS ||--o{ REVIEWS : receives_for
    PRODUCT_VARIANTS ||--o{ REVIEWS : variant_target
    USERS ||--o{ REVIEW_LIKES : likes
    REVIEWS ||--o{ REVIEW_LIKES : liked_by
```
