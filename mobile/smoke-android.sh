#!/usr/bin/env bash
# এমুলেটরে অ্যাপ বসিয়ে ইন্টারনেট ছাড়া খোলে, ছবি তোলে, ক্র্যাশ হলে ব্যর্থ হয়
set -euo pipefail
id=com.biologypathshala.app; mkdir -p screens
adb install -r biology-pathshala.apk
adb shell svc wifi disable; adb shell svc data disable
adb shell am start -W -n $id/.MainActivity; sleep 20
adb exec-out screencap -p > screens/android-home.png
read -r w h <<< "$(adb shell wm size | tail -1 | grep -oE '[0-9]+x[0-9]+' | tr x ' ')"
adb shell uiautomator dump /sdcard/u.xml >/dev/null && adb pull /sdcard/u.xml screens/ui.xml
grep -q 'আমার পড়া' screens/ui.xml
adb shell input tap $((w*7/10)) $((h*93/100)); sleep 4
adb exec-out screencap -p > screens/android-book.png
adb shell input keyevent 4; sleep 2
adb exec-out screencap -p > screens/android-back.png
adb shell pidof $id
adb logcat -d | grep -E 'FATAL EXCEPTION|Uncaught' && exit 1 || true
