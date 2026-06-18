# Testing Guidelines

- Feature tests should target HTTP contracts directly (routes, responses, inertia payloads) and avoid reaching into controller internals.
- Avoid relying on database seeders during tests; build records inline via factories or direct model creation so tests stay isolated and deterministic.
- When asserting Inertia responses, always verify the component name and the critical props the frontend relies on.
- For API-style endpoints, favour `postJson`/`getJson` to capture validation errors as `422` instead of redirects, and assert the response status (e.g., 201 for resource creation) before inspecting payloads.
- Reset or isolate per-user state at the start of each test (e.g., deleting carts, wishlists) so assertions remain deterministic.
- Local flow for contributors:
  1. `make test-prepare` – rebuild the testing database (fresh migrations + seeds).
  2. Write/adjust tests under `tests/Feature` or `tests/Unit`; rely on factories where possible.
  3. Run targeted suites via `php artisan test --filter <ClassName>` while iterating.
  4. Before pushing, execute `make coverage-html` to run the full suite and capture coverage at `public/coverage/index.html`.
  5. Finish with `make sync` to apply Pint/ESLint/Prettier, commit, and push (this also ensures the repo stays formatted consistently).
