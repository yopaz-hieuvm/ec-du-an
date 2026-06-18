#!/bin/bash
set -e

##############################################
# CONFIG
##############################################

APP_NAME="laravel-ec"
BASE_DIR="$(pwd)"
BUILD_DIR="$BASE_DIR/build"
WORK_DIR="$BASE_DIR/workdir"
TIMESTAMP=$(date +"%Y%m%d-%H%M%S")
ARTIFACT_NAME="${APP_NAME}-${TIMESTAMP}.zip"
ARTIFACT_PATH="$BUILD_DIR/$ARTIFACT_NAME"

##############################################
# CLEAN WORKDIR
##############################################

echo "==> Cleaning workdir..."
rm -rf "$WORK_DIR"
mkdir -p "$WORK_DIR"

##############################################
# CLEAN BUILD DIR
##############################################

mkdir -p "$BUILD_DIR"

##############################################
# COPY SOURCE CODE
##############################################

echo "==> Copying source code into workdir..."
rsync -a \
    --exclude=".git" \
    --exclude="node_modules" \
    --exclude="vendor" \
    --exclude="storage" \
    --exclude=".env" \
    --exclude="build" \
    --exclude="workdir" \
    "$BASE_DIR/" "$WORK_DIR"

##############################################
# INSTALL COMPOSER (COPY CACHE + FALLBACK)
##############################################

echo "==> Copying vendor cache (if exists)..."
cd "$WORK_DIR"
if [ -d "$BASE_DIR/vendor" ]; then
    cp -R "$BASE_DIR/vendor" "$WORK_DIR/vendor" || true
fi

echo "==> Ensuring composer dependencies (fallback if needed)..."
composer install --no-dev --prefer-dist --optimize-autoloader --no-interaction

##############################################
# INSTALL NODE MODULES (COPY CACHE + FALLBACK)
##############################################

echo "==> Copying node_modules cache (if exists)..."
if [ -d "$BASE_DIR/node_modules" ]; then
    cp -R "$BASE_DIR/node_modules" "$WORK_DIR/node_modules" || true
fi

echo "==> Ensuring npm dependencies (fallback if needed)..."
npm ci --prefer-offline --no-audit

echo "==> Running Vite build..."
npm run build --silent

# echo "==> Installing admin frontend deps..."
# cd "$WORK_DIR/frontend/admin"
# npm ci --prefer-offline --no-audit

# echo "==> Building admin frontend..."
# npm run build --silent

cd "$WORK_DIR"

##############################################
# PACKAGE ARTIFACT
##############################################

echo "==> Creating artifact ZIP..."
cd "$WORK_DIR"
zip -qr "$ARTIFACT_PATH" .

##############################################
# PRUNE OLD ARTIFACTS
##############################################

echo "==> Pruning old artifacts (keep 5 most recent)..."
mapfile -t EXISTING_ARTIFACTS < <(ls -1t "$BUILD_DIR"/*.zip 2>/dev/null || true)
if [ "${#EXISTING_ARTIFACTS[@]}" -gt 5 ]; then
    OLD_ARTIFACTS=("${EXISTING_ARTIFACTS[@]:5}")
    for artifact in "${OLD_ARTIFACTS[@]}"; do
        rm -f "$artifact"
    done
fi

echo "==> DONE!"
echo "Artifact created at: $ARTIFACT_PATH"
