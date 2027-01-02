#!/usr/bin/env bash
# এমুলেটরে অ্যাপ বসিয়ে ইন্টারনেট ছাড়া চালায়, ছবি তোলে, ক্র্যাশ হলে ব্যর্থ হয়
set -euo pipefail
mkdir -p screens
adb install -r biology-pathshala.apk
# সিস্টেমের "সাড়া দিচ্ছে না" জানালা যেন পরীক্ষা আটকে না দেয়; অ্যাপের ক্র্যাশ নিচে logcat-এ ধরা পড়ে
adb shell settings put global hide_error_dialogs 1
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -W -n com.biologypathshala.app/.MainActivity
sleep 8; adb exec-out screencap -p > screens/device.png
node smoke-android.mjs || { adb logcat -d | grep -E 'Capacitor|FATAL|AndroidRuntime|ANR in' | tail -60; adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp'; exit 1; }
! adb logcat -d | grep -E 'FATAL EXCEPTION|Render process'
