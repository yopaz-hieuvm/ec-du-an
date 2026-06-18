## Notes

- Wishlist API operations on the customer-facing SPA now rely on the standard `web` middleware session guard. Requests to `/api/wishlist/*` will return 401 if the visitor has no authenticated session, so keep the frontend login flow tied to the Laravel session cookies and refresh the page before calling the wishlist endpoints.
