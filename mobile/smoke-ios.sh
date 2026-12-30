#!/usr/bin/env bash
# আইফোন সিমুলেটরে অ্যাপ খুলে ছবি তোলে
set -euo pipefail
mkdir -p screens
dev=$(xcrun simctl list devices available | grep -E 'iPhone' | grep -oE '[0-9A-F-]{36}' | head -1)
xcrun simctl boot "$dev"; xcrun simctl bootstatus "$dev"
xcrun simctl install "$dev" build/Build/Products/Debug-iphonesimulator/App.app
xcrun simctl launch "$dev" com.biologypathshala.app; sleep 25
xcrun simctl io "$dev" screenshot screens/ios-home.png
xcrun simctl spawn "$dev" launchctl list | grep -q com.biologypathshala.app
