#!/usr/bin/env bash
# verify-apk.sh — accept a supplied APK only when apksigner verifies it and
# the application ID is com.timeledger.app. Rejects invalid APKs with a clear
# reason. Emulator/device runs are SIMULATOR ACTIVE.
#
# Usage: bash scripts/verify-apk.sh path/to/app.apk [debug|release] [--pr-only]
#   --pr-only  verify and report only; do not copy into public/apk-hub/
set -euo pipefail

APK_PATH=""
SIGNING="debug"
PR_ONLY=0
for arg in "$@"; do
  case "$arg" in
    --pr-only) PR_ONLY=1 ;;
    debug|release) SIGNING="$arg" ;;
    *) APK_PATH="$arg" ;;
  esac
done

if [ -z "$APK_PATH" ] || [ ! -f "$APK_PATH" ]; then
  echo "verify-apk: FAIL — usage: bash scripts/verify-apk.sh path/to/app.apk [debug|release] [--pr-only]" >&2
  exit 2
fi

if [ -z "${ANDROID_HOME:-}${ANDROID_SDK_ROOT:-}" ]; then
  echo "verify-apk: FAIL — ANDROID_HOME/ANDROID_SDK_ROOT not set; cannot run apksigner" >&2
  exit 3
fi

SDK="${ANDROID_HOME:-$ANDROID_SDK_ROOT}"
APKSIGNER="$(find "$SDK/build-tools" -name apksigner | sort -V | tail -1)"
AAPT="$(find "$SDK/build-tools" -name aapt2 -o -name aapt | sort -V | tail -1)"

if [ -z "$APKSIGNER" ]; then
  echo "verify-apk: FAIL — apksigner not found under $SDK/build-tools" >&2
  exit 4
fi

echo "verify-apk: running apksigner verify on $APK_PATH"
if ! "$APKSIGNER" verify --print-certs "$APK_PATH" > /tmp/verify-apk-certs.txt 2>&1; then
  echo "verify-apk: FAIL — apksigner verify rejected the APK:" >&2
  cat /tmp/verify-apk-certs.txt >&2
  exit 5
fi

BADGING="$("$AAPT" dump badging "$APK_PATH" 2>/dev/null || true)"
if ! echo "$BADGING" | grep -q "package: name='com.timeledger.app'"; then
  echo "verify-apk: FAIL — application ID is not com.timeledger.app" >&2
  echo "$BADGING" | head -5 >&2
  exit 6
fi

SHA="$(sha256sum "$APK_PATH" | cut -d' ' -f1)"
SIZE="$(wc -c < "$APK_PATH")"
NAME="$(basename "$APK_PATH")"

echo "verify-apk: PASS — $NAME verified (application ID com.timeledger.app, $SIGNING build)"
echo "verify-apk: SHA-256 $SHA"
echo "verify-apk: size $SIZE bytes"

if [ "$PR_ONLY" = "1" ]; then
  echo "verify-apk: PR mode — skipping public/apk-hub/ publication"
  exit 0
fi

cp "$APK_PATH" "public/apk-hub/$NAME" 2>/dev/null || {
  mkdir -p public/apk-hub
  cp "$APK_PATH" "public/apk-hub/$NAME"
}
cat > "public/apk-hub/$NAME.meta.json" <<EOF
{
  "filename": "$NAME",
  "sha256": "$SHA",
  "sizeBytes": $SIZE,
  "signing": "$SIGNING",
  "applicationId": "com.timeledger.app",
  "verifiedBy": "scripts/verify-apk.sh"
}
EOF
