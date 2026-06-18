## Project Overview

This repository hosts a commercial e-commerce platform built with Laravel on the backend and an Inertia.js bridge to a React.js frontend.

## Project Structure

- `app/`, `routes/`, `config/`, etc. run the Laravel backend API and customer-facing Inertia experience (`resources/` + `public/`).
- `frontend/admin/` contains the standalone React/Vite admin UI that talks to the Laravel API via REST tokens—leave customer resources alone when editing this stack.

## Tooling Notes

- Run `make format` to apply automatic formatting via Laravel Pint, ESLint, and Prettier.
- Use `make coverage` to produce CLI coverage summaries and `make coverage-html` when you also need the HTML report.

## Coding Rules

- Define route handlers in controllers; avoid returning Inertia responses directly from route definitions.
- Use English-language content for all database seeders.
- Refactor any PHP or JSX file that grows beyond 500 lines by splitting functionality into dedicated controllers/components so each file stays manageable.
- Treat cart and order payloads as variant-centric data: even simple products will rely on their variants, so emit variant details before product information and prefer variant attributes in UI flows.
- Always read prices off the variant's `final_price` helper before rendering, cart persistence, or checkout to ensure flash-sale adjustments are respected, since `final_price` wraps the existing flash sale logic.
- Use the `image_url` columns available on both variants and products when hydrating visuals; convert them with `ImageUrl::from(..., 's3')` instead of other thumbnail helpers.
- When adding new UI strings, update the relevant JSON bundles under `resources/js/i18n/locales/<locale>/common.json` and run `php artisan translation:update` so the database-backed translations stay synced with the JSON files.
