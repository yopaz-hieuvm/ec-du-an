# Localization Guidelines

## 1. Backend

### Category/Product data

- All localized output must flow through API resources (`CategoryResource`, `ProductShowResource`, `ProductCardResource`, etc.).
- Resources encapsulate locale fallbacks; reuse them (or their helpers) instead of accessing `name_km`/`description_km` directly.
- Controllers/services that need localized labels (filters, breadcrumbs, etc.) should resolve the appropriate resource and reuse its `name`/`description` fields.
- When naming fields in JSON payloads, keep both English and Khmer keys only if strictly needed. Otherwise, expose the localized field (e.g., `name`) plus raw `*_km` values when editors need them.

## 2. Frontend

### Components

- Always call `useI18n()` for UI strings; fallback to English only when necessary.
- When rendering category names, consume the localized `name` field coming from the backend resource.
- Reuse shared translations (`common.*`, `catalog.*`, `productDetail.*`, `cart.*`, etc.) instead of hard-coded values.

### Translations

- Add new keys to both `resources/js/i18n/locales/en-US/common.json` and `km-KH/common.json`.
- Keep translations grouped by feature (e.g., `cart.*`, `productDetail.*`, `detailTabs.*`, `catalog.*`).
- Use descriptive keys (e.g., `cart.checkout`, `catalog.sections.price`).

## 3. Data seeding / DB

- Seed categories/products with Khmer fields (`name_km`, `description_km`, etc.) where applicable so resources can localize correctly.

## 4. Testing

- After changes, switch locales (English/Km) and confirm UI text updates accordingly.
- For filters/top categories, inspect payload to ensure the localized `name` computed by `CategoryResource` is present.

## 5. General practices

- Never hardcode Khmer text in JS/PHP files; use translation files.
- For placeholders or fallback sentences, use English default via `t(key, { fallback: "..." })`.
- Run `make format` after modifications to ensure consistency.
