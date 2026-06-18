#!/bin/bash
set -e

##############################################
# CONFIG
##############################################

SERVER1="root@s1.tinker.vn"
SERVER2="root@s2.tinker.vn"

APP_DIR="/var/www/tinker.vn"
RELEASES_DIR="$APP_DIR/releases"
CURRENT_LINK="$APP_DIR/current"
SHARED_DIR="$APP_DIR/shared"
SELLER_APP_DIR="/var/www/seller.tinker.vn"
SELLER_CURRENT="$SELLER_APP_DIR/current"
SELLER_DIST_LINK="$SELLER_CURRENT/dist"

PHP_FPM_SERVICE="php8.3-fpm"

##############################################
# FIND LATEST ARTIFACT
##############################################

BUILD_DIR="$(pwd)/build"
LATEST_ARTIFACT=$(ls -t "$BUILD_DIR"/*.zip | head -n 1)

if [ -z "$LATEST_ARTIFACT" ]; then
    echo "❌ ERROR: No artifact found in $BUILD_DIR"
    exit 1
fi

echo "==> Latest artifact: $LATEST_ARTIFACT"

##############################################
# FUNCTION: DEPLOY REMOTE NODE
##############################################

deploy_node() {
    SERVER=$1
    RUN_MIGRATE=$2

    echo "---------------------------------------------"
    echo "==> Deploying to $SERVER"
    echo "---------------------------------------------"

    ARTIFACT_NAME=$(basename $LATEST_ARTIFACT .zip)
    TIMESTAMP=$ARTIFACT_NAME

    RELEASE_DIR="$RELEASES_DIR/$TIMESTAMP"

    ssh $SERVER bash <<EOF
set -e

echo "==> Ensuring seller directory structure..."
mkdir -p $SELLER_APP_DIR
mkdir -p $SELLER_CURRENT

echo "==> Creating release directory: $RELEASE_DIR"
mkdir -p $RELEASE_DIR

echo "==> Ensuring storage/framework structure exists..."
mkdir -p $SHARED_DIR/storage/framework/cache
mkdir -p $SHARED_DIR/storage/framework/sessions
mkdir -p $SHARED_DIR/storage/framework/views
chown -R www-data:www-data $SHARED_DIR/storage
chmod -R 775 $SHARED_DIR/storage

echo "==> Extracting artifact..."
mkdir -p $RELEASE_DIR/artifact
unzip -q $RELEASES_DIR/$(basename $LATEST_ARTIFACT) -d $RELEASE_DIR/artifact

echo "==> Linking .env and storage..."
ln -sfn $SHARED_DIR/.env $RELEASE_DIR/artifact/.env
rm -rf $RELEASE_DIR/artifact/storage
ln -sfn $SHARED_DIR/storage $RELEASE_DIR/artifact/storage

echo "==> Optimizing Laravel..."
php $RELEASE_DIR/artifact/artisan optimize

echo "==> Restarting queue workers..."
php $RELEASE_DIR/artifact/artisan queue:restart

if [ "$RUN_MIGRATE" = "yes" ]; then
    echo "==> Migrating database..."
    php $RELEASE_DIR/artifact/artisan migrate --force
    echo "==> Updating translations..."
    php $RELEASE_DIR/artifact/artisan translation:update
fi

# Horizon reload (commented for future use)
# echo "==> Restarting Horizon..."
# php $RELEASE_DIR/artifact/artisan horizon:terminate

echo "==> Linking current → release"
ln -sfn $RELEASE_DIR $CURRENT_LINK

echo "==> Linking seller dist → release dist"
ln -sfn $RELEASE_DIR/artifact/frontend/admin/dist $SELLER_DIST_LINK

# echo "==> Reloading PHP-FPM"
# systemctl reload $PHP_FPM_SERVICE

echo "==> DONE deploying on $SERVER"
EOF
}

##############################################
# SYNC ARTIFACT TO SERVERS
##############################################

echo "==> Uploading artifact to servers..."
rsync -avz --progress "$LATEST_ARTIFACT" "$SERVER1:$RELEASES_DIR/"
rsync -avz --progress "$LATEST_ARTIFACT" "$SERVER2:$RELEASES_DIR/"

##############################################
# PRUNE OLD ARTIFACTS ON BUILD MACHINE
##############################################

echo "==> Pruning old local artifacts (keep 5 most recent)..."
mapfile -t EXISTING_ARTIFACTS < <(ls -1t "$BUILD_DIR"/*.zip 2>/dev/null || true)
if [ "${#EXISTING_ARTIFACTS[@]}" -gt 5 ]; then
    OLD_ARTIFACTS=("${EXISTING_ARTIFACTS[@]:5}")
    for artifact in "${OLD_ARTIFACTS[@]}"; do
        rm -f "$artifact"
    done
fi

##############################################
# DEPLOY NODE 1 (WITH MIGRATION)
##############################################

deploy_node $SERVER1 "yes"

##############################################
# DEPLOY NODE 2 (NO MIGRATION)
##############################################

deploy_node $SERVER2 "no"

echo "---------------------------------------------"
echo "==> ALL DONE. Deployment successful!"
