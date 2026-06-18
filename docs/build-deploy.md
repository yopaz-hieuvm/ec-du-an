# Build & Deployment Flow

## Build server

- The build happens on a dedicated builder that runs `ci/build.sh`. This script copies the repo into `workdir`, installs Composer/NPM deps, runs the Laravel Vite build, and now also installs + builds the `frontend/admin` bundle (see the `npm ci` + `npm run build` steps under `frontend/admin` above).
- After the full build finishes, `ci/build.sh` zips the entire `workdir` into `build/{{APP_NAME}}-{{timestamp}}.zip`. That ZIP is the artifact you distribute to the production nodes.
- From the build server you `rsync` the new artifact to each production release directory and then call `ci/deploy.sh`.

## Production deploy

1. `ci/deploy.sh` finds the newest ZIP under `build/` and uploads it to both production nodes (`s1` + `s2`) via `rsync`.
2. Each node extracts the artifact into `/var/www/tinker.vn/releases/<timestamp>/artifact`, links the shared `.env`/`storage` directories, runs migrations (on the primary node only), optimizes Laravel, restarts queue workers, and repoints `/var/www/tinker.vn/current` at the new release.
3. `deploy.sh` also restarts PHP-FPM/Horizon hooks if you uncomment those sections later.
4. Because assets (including `frontend/admin/dist`) are built during the `ci/build.sh` step, the deployed release already contains the compiled admin SPA and does not need a second runtime build on the production servers.

Document this flow so anyone onboarding can understand how the build server, artifact transfer, and symlinked releases work together.
