#!/usr/bin/env bash
# এমুলেটরে অ্যাপ বসিয়ে ইন্টারনেট ছাড়া চালায়, ছবি তোলে, ক্র্যাশ হলে ব্যর্থ হয়
set -euo pipefail
mkdir -p screens
adb install -r biology-pathshala.apk
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -W -n com.biologypathshala.app/.MainActivity
sleep 5; adb exec-out screencap -p > screens/device.png
node smoke-android.mjs || { adb logcat -d | grep -E 'Capacitor|chromium|FATAL|AndroidRuntime|DEBUG  ' | tail -40; exit 1; }
! adb logcat -d | grep -E 'FATAL EXCEPTION|Render process'
