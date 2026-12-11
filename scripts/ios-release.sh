#!/bin/zsh
# Builds the App Store version and uploads it to App Store Connect.
# Usage: npm run testflight   (or scripts/ios-release.sh [TEAM_ID], default team 77H93N462G)
# For the build you submit to App Review: STORE=1 npm run testflight (no test button, no GEMMA code)
# Needs: Xcode signed in to the Apple ID of the paid team (an iPhone is registered to the team since 8 Nov 2026).
set -e -o pipefail
TEAM="${1:-77H93N462G}"
ROOT="${0:A:h:h}"; OUT="$ROOT/release/ios"; mkdir -p "$OUT"
cd "$ROOT"; npm run build >/dev/null; npx cap sync ios >/dev/null
cat > "$OUT/export.plist" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>upload</string>
  <key>teamID</key><string>$TEAM</string>
  <key>signingStyle</key><string>automatic</string>
  <key>uploadSymbols</key><true/>
</dict></plist>
PL
cd ios/App
# Signing in: an App Store Connect API key never signs out (Xcode's own sign-in keeps getting dropped).
# Put the key file at ~/.appstoreconnect/private_keys/AuthKey_<KEY_ID>.p8 and its two IDs in ~/.appstoreconnect/underskin.env:
#   ASC_KEY_ID=XXXXXXXXXX
#   ASC_ISSUER_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
# Both live outside the project, so they are never committed. Without them the script uses Xcode's sign-in as before.
AUTH=()
if [[ -f ~/.appstoreconnect/underskin.env ]]; then
  source ~/.appstoreconnect/underskin.env
  KEYF=~/.appstoreconnect/private_keys/AuthKey_${ASC_KEY_ID}.p8
  if [[ -n "$ASC_KEY_ID" && -n "$ASC_ISSUER_ID" && -f "$KEYF" ]]; then
    AUTH=(-authenticationKeyPath "$KEYF" -authenticationKeyID "$ASC_KEY_ID" -authenticationKeyIssuerID "$ASC_ISSUER_ID")
    echo "Signing in with the App Store Connect API key $ASC_KEY_ID"
  else echo "underskin.env found but the key file or an ID is missing: using Xcode's sign-in"; fi
fi
# every upload needs a new build number: use the date and time
BUILD=$(date +%Y%m%d%H%M)
xcodebuild -project App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' \
  -archivePath "$OUT/UnderTheSkin.xcarchive" DEVELOPMENT_TEAM="$TEAM" CURRENT_PROJECT_VERSION="$BUILD" \
  -allowProvisioningUpdates "${AUTH[@]}" archive | tail -3
xcodebuild -exportArchive -archivePath "$OUT/UnderTheSkin.xcarchive" -exportOptionsPlist "$OUT/export.plist" \
  -exportPath "$OUT/export" -allowProvisioningUpdates "${AUTH[@]}" | tail -5
echo "Uploaded build $BUILD. It appears in App Store Connect → TestFlight in about 10–30 minutes."
