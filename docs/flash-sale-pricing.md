## Flash Sale Pricing Logic

This document explains how the application determines the final price for products participating in a flash sale.

### Data sources

- `products` table: contains the base `price` and `old_price` for each product.
- `flash_sale_items`: links products to campaigns and may define:
  - `flash_price`: a hard override for the sale price.
  - `discount_percent`: a percentage-based reduction applied to the base price.
  - `discount_amount`: a fixed amount to subtract from the product price (newly introduced).

### Decision flow (see `App\Services\FlashSaleService::buildResponse`)

1. The service looks up the active campaign/item via `Product::activeFlashSaleItem`.
2. If the item stores `flash_price`, that value becomes the final price and flows back to the UI.
3. Otherwise the service checks `discount_amount`. If present, the final price equals `base_price - discount_amount`.
4. If neither `flash_price` nor `discount_amount` is set, the service falls back to `discount_percent`. The percent may come directly from the item or from the campaign definition if the item is empty. The final price is `base_price - floor(base_price * percent / 100)`.
5. If none of these values exist, the product is treated as having no flash sale (`is_flash_sale` = `false`).

### Additional notes

- Seeders and factories now populate `discount_amount` alongside `flash_price`/`discount_percent` so non-percent drops can be generated consistently.
- Frontend components (`PriceBlock`, `flashSale` cards) consume the structured flash-sale payload and format the displayed price using the calculated `final_price`, `discount_amount`, and `discount_percent`.
- The `FlashSaleItemResource` and `ProductShowResource` expose these values so both catalog and detail endpoints render consistent pricing.

