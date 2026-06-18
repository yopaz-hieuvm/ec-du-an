```mermaid
erDiagram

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

    PRODUCTS {
        bigint id PK
        string name
        string slug
        datetime created_at
        datetime updated_at
    }

    FEATURED_PRODUCTS ||--|| PRODUCTS : highlights
```
