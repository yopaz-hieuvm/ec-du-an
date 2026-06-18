#!/usr/bin/env bash

set -euo pipefail

TARGET_DIR="${1:-resources}"
QUALITY="${PNGQUANT_QUALITY:-65-85}"
CONCURRENCY="${PNGQUANT_CONCURRENCY:-4}"

if ! command -v pngquant >/dev/null 2>&1; then
    echo "Error: pngquant is not installed or not in PATH." >&2
    exit 1
fi

if [[ ! -d "$TARGET_DIR" ]]; then
    echo "Error: target directory '$TARGET_DIR' does not exist." >&2
    exit 1
fi

echo "Optimizing PNG images under '$TARGET_DIR' with quality $QUALITY..."

export QUALITY
export CONCURRENCY

find "$TARGET_DIR" -type f -name '*.png' -print0 |
    xargs -0 -P "$CONCURRENCY" -I{} bash -c '
        file="$1"
        pngquant --quality "$QUALITY" --force --output "$file" "$file"
        echo "Optimized: $file"
    ' _ {}

echo "PNG optimization completed."
