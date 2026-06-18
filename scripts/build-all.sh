#!/usr/bin/env bash
# build-all.sh — Build projects for local Valet hosting
#
# Domains:
#   https://ec.test        — Laravel + Inertia (customer)
#   https://admin.ec.test  — Vue admin panel  (admin/dist → valet link admin.ec)
#   https://seller.ec.test — React seller SPA (seller/dist → valet link seller.ec)
#
# First-time setup (run once):
#   cd admin/dist  && valet link admin.ec
#   cd seller/dist && valet link seller.ec

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m'

log()    { echo -e "${BLUE}[build]${NC} $*"; }
ok()     { echo -e "${GREEN}[✓]${NC} $*"; }
err()    { echo -e "${RED}[✗]${NC} $*" >&2; }
header() { echo -e "\n${BOLD}$*${NC}"; }

BUILD_CUSTOMER=true
BUILD_ADMIN=true
BUILD_SELLER=true
# --customer-full installs composer + npm deps before building
CUSTOMER_FULL=false

for arg in "$@"; do
  case $arg in
    --only=customer) BUILD_ADMIN=false;    BUILD_SELLER=false ;;
    --only=admin)    BUILD_CUSTOMER=false; BUILD_SELLER=false ;;
    --only=seller)   BUILD_CUSTOMER=false; BUILD_ADMIN=false  ;;
    --skip=customer) BUILD_CUSTOMER=false ;;
    --skip=admin)    BUILD_ADMIN=false    ;;
    --skip=seller)   BUILD_SELLER=false   ;;
    --customer-full) CUSTOMER_FULL=true   ;;
    --help|-h)
      echo "Usage: $0 [options]"
      echo "  --only=customer|admin|seller   Build only that project"
      echo "  --skip=customer|admin|seller   Skip that project"
      echo "  --customer-full                Also run composer install + npm ci before customer build"
      exit 0
      ;;
  esac
done

FAILED=()

# ── 1. Customer (Laravel + Inertia) ───────────────────────────────────────────
if $BUILD_CUSTOMER; then
  header "ec.test  (Laravel + Inertia)"
  cd "$ROOT"

  if $CUSTOMER_FULL; then
    log "Installing PHP dependencies…"
    if composer install --no-interaction --prefer-dist --optimize-autoloader 2>&1; then
      ok "composer install"
    else
      err "composer install failed"; FAILED+=(customer); BUILD_CUSTOMER=false
    fi

    if $BUILD_CUSTOMER; then
      log "Installing JS dependencies…"
      if npm ci --prefer-offline 2>&1; then ok "npm ci"; else err "npm ci failed"; FAILED+=(customer); BUILD_CUSTOMER=false; fi
    fi
  fi

  if $BUILD_CUSTOMER; then
    log "Building Inertia assets…"
    if npm run build 2>&1; then
      ok "npm run build → public/build/"
    else
      err "customer build failed"; FAILED+=(customer)
    fi
  fi
fi

# ── 2. Admin (Vue) ────────────────────────────────────────────────────────────
if $BUILD_ADMIN; then
  header "admin.ec.test  (Vue)"
  cd "$ROOT/admin"

  log "Installing JS dependencies…"
  if npm ci --prefer-offline 2>&1; then ok "npm ci"; else err "npm ci failed"; FAILED+=(admin); BUILD_ADMIN=false; fi

  if $BUILD_ADMIN; then
    log "Building…"
    if npm run build 2>&1; then ok "npm run build → admin/dist/"; else err "admin build failed"; FAILED+=(admin); fi
  fi
fi

# ── 3. Seller (React) ─────────────────────────────────────────────────────────
if $BUILD_SELLER; then
  header "seller.ec.test  (React)"
  cd "$ROOT/seller"

  log "Installing JS dependencies…"
  if npm ci --prefer-offline 2>&1; then ok "npm ci"; else err "npm ci failed"; FAILED+=(seller); BUILD_SELLER=false; fi

  if $BUILD_SELLER; then
    log "Building…"
    if npm run build 2>&1; then ok "npm run build → seller/dist/"; else err "seller build failed"; FAILED+=(seller); fi
  fi
fi

# ── Summary ───────────────────────────────────────────────────────────────────
echo ""
if [ ${#FAILED[@]} -eq 0 ]; then
  echo -e "${GREEN}${BOLD}All builds succeeded.${NC}"
else
  err "Failed builds: ${FAILED[*]}"
  exit 1
fi
