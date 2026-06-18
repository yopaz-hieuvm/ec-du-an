# Token-Based Admin Auth Migration

## Goals
- Replace cookie+CSRF sessions for the admin SPA with a fully stateless Sanctum token flow.
- Keep the `https://tinker.vn` customer experience on session cookies while letting `https://seller.tinker.vn` (and other admin domains) authenticate via Bearer tokens.

## Backend changes
1. **Login / logout / me routes**
   - `POST /api/login`: validate `email`/`password`, issue `createToken('seller-access')->plainTextToken`, return `{ user, token }`.
   - `POST /api/logout`: protected by `auth:sanctum`, call `currentAccessToken()->delete()` to revoke.
   - `GET /api/me`: return `auth()->user()` so the UI can hydrate user data.
   - Apply throttling (`throttle:5,1` for login, `throttle:10,1` for logout) to limit abuse.
2. **Auth / Sanctum config**
   - Add a `sanctum` guard in `config/auth.php` pointing to the `users` provider.
   - Use Sanctum’s bearer guard instead of stateful sessions for API routes.
   - Set `config/sanctum.php` to an empty `stateful` array and specify `expiration` (e.g. driven by `SANCTUM_TOKEN_EXPIRATION`).
   - Keep `HasApiTokens` on `App\Models\User`.
3. **CORS & CSRF**
   - Drop `/sanctum/csrf-cookie` usage entirely and remove `withCredentials` from the admin client.
   - `config/cors.php`: leave `allowed_origins` focused on `tinker.vn`/`*.tinker.vn` and set `supports_credentials => false` since tokens—not cookies—travel across domains.
   - Continue to protect customer routes with CSRF/session middleware; API routes operate outside of it.

## Frontend adjustments (admin SPA only)
1. **Axios bearer client**
   - Create an Axios instance that hits `${VITE_API_URL ?? ''}` (default same origin) and prefixes every request with `/api`.
   - Persist tokens in `localStorage` (e.g., `seller_token`) and attach `Authorization: Bearer <token>` via a request interceptor.
   - Clear the stored token when the server responds with `401` or after logout.
2. **Auth flows**
   - `login`: `POST /api/login` → store returned token → return user for context and redirect.
   - `logout`: `POST /api/logout`, clear token regardless of server response.
   - `fetchUser`: `GET /api/me` to seed `AuthContext`. If the call fails (401 or network), clear the token and treat the user as unauthenticated.
   - `ProtectedRoute`: continue guarding the dashboard by checking `user` after `fetchUser` completes.
3. **Vite proxy**
   - Proxy `/api` to `VITE_API_URL` (default `https://tinker.vn`) during local development—remove the old `/sanctum`/`/admin` proxies.

## Security extras
- **Token expiration**: configure `SANCTUM_TOKEN_EXPIRATION` (default 120 minutes) so issued tokens auto-expire.
- **Rate limiting**: throttle login/logout requests to slow brute-force attempts.
- **Token revocation**: always delete the current access token on logout and consider rotating tokens (e.g., issue a new token on each login and delete all others when suspicious activity is detected).
- **Refresh strategy (optional)**: if you need longer lived sessions, implement a refresh-token table and endpoint that replicates the bearer workflow without cookies.

## Migration checklist
1. Remove any `/sanctum/csrf-cookie` calls and `withCredentials: true` flags from the admin React code.
2. Ensure `VITE_API_URL` points at the API root (e.g., `https://tinker.vn`) and that the app calls `/api/login`, `/api/me`, `/api/logout`.
3. Update `.env` to include `SANCTUM_TOKEN_EXPIRATION` if you want non-default expiry, and keep `SESSION_DOMAIN` untouched for the customer frontend.
4. Restart workers so `config/sanctum.php` and the new CORS settings take effect.
5. Confirm the admin UI sends `Authorization: Bearer <token>` and not cookies.

## Testing
1. `POST https://tinker.vn/api/login` with valid admin credentials → response contains `token` + `user`.
2. Use the returned bearer token to `GET https://tinker.vn/api/me` → should return the current user.
3. `POST https://tinker.vn/api/logout` with the same token → server returns 200 and any subsequent `/api/me` returns 401.
4. Load the admin UI from `https://seller.tinker.vn`; it must redirect to `/login` when no token is present and succeed immediately when a valid token is stored.
5. Check devtools storage: no `XSRF-TOKEN` cookie and `seller_token` set in `localStorage` only.
