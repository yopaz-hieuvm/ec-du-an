# Product Card Resource Notes

- `App\\Http\\Resources\\ProductCardResource` centralizes the product-card payload used on the homepage, category listings, etc.
- Accepts optional context (e.g., `variant`, `hot`) so callers can tailor pricing/images per scenario without duplicating logic.
- Preferred usage:
  ```php
  ProductCardResource::make($product, [
      'variant' => $product->defaultVariant,
      'hot' => true,
  ])->toArray(request());
  ```
- Automatically formats prices/discounts via `MoneyFormatter` and builds galleries using variant + product imagery.
- Falls back to placeholder assets if no images exist, keeping UI components simple.
