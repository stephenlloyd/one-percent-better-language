#!/usr/bin/env bash
# Signed Play release bundle for com.onepercentbetter.language.
# RevenueCat public SDK keys are passed as Expo build defines, the same role
# --dart-define plays in a Flutter release build.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

export ANDROID_HOME="${ANDROID_HOME:-/home/ubuntu/android-sdk}"
export ANDROID_SDK_ROOT="${ANDROID_SDK_ROOT:-$ANDROID_HOME}"
export EXPO_PUBLIC_REVENUECAT_ANDROID_KEY="${EXPO_PUBLIC_REVENUECAT_ANDROID_KEY:-goog_MSNofiiKOstEELBWFbazGqEtNOI}"
export EXPO_PUBLIC_REVENUECAT_IOS_KEY="${EXPO_PUBLIC_REVENUECAT_IOS_KEY:-appl_PlTUsftIqqSbJPDAvxACtZwwner}"

if [[ -z "$EXPO_PUBLIC_REVENUECAT_ANDROID_KEY" ]]; then
  echo "EXPO_PUBLIC_REVENUECAT_ANDROID_KEY is required" >&2
  exit 1
fi

VERSION_CODE="$(node -e "console.log(require('./app.json').expo.android.versionCode)")"
if [[ -f android/app/build.gradle ]]; then
  sed -i "s/versionCode [0-9][0-9]*/versionCode ${VERSION_CODE}/" android/app/build.gradle
fi

if [[ ! -f /opt/cursor/artifacts/keystore.properties || ! -f /opt/cursor/artifacts/onepercentbetter-upload.jks ]]; then
  echo "Upload keystore is missing from /opt/cursor/artifacts" >&2
  exit 1
fi

cd android
./gradlew bundleRelease

AAB="app/build/outputs/bundle/release/app-release.aab"
test -f "$AAB"
echo "Built $ROOT/android/$AAB versionCode=${VERSION_CODE}"
