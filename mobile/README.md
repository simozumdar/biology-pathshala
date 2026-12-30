# বায়োলজি পাঠশালা মোবাইল অ্যাপ

ওয়েবসাইটের একই ফাইল (`../ssc.js`, `../hsc1.js`, `../content.js` ইত্যাদি) থেকে Android অ্যাপ তৈরি হয় ([Capacitor](https://capacitorjs.com) দিয়ে)। কনটেন্ট দুই জায়গায় লিখতে হয় না।

- `build.mjs`: সাইটের ফাইল থেকে `www/` বানায় এবং অ্যাপের জন্য কিছু লেখা বদলায়
- `src/`: শুধু অ্যাপের অংশ (নিচের মেনু, আমার পড়া, ছবি বড় করা, ব্যাক বোতাম)
- `test.mjs`: ফোনের মাপে সব পাতা ও ফর্ম পরীক্ষা
- `android/`: Google Play-এর জন্য মূল প্রজেক্ট

iOS এখন নেই। পরে লাগলে `npm i @capacitor/ios && npx cap add ios` দিয়ে একই কোড থেকে যোগ করা যায়।

`npm ci && npm run build && npm test`। তারপর `npm run sync`।

`main` বা `claude/` ব্রাঞ্চে push করলে GitHub Actions-এ APK তৈরি হয় (Actions > Mobile app > Artifacts > android-apk-36)।

## ওয়েবসাইটের সাথে পার্থক্য

Google Play-এর নিয়মে অ্যাপের ভেতরে ডিজিটাল পণ্য বিকাশে বিক্রি করা যায় না। তাই অ্যাপে শুধু ছাপা বইয়ের অর্ডার আছে, PDF বই ও কোর্স ফি-র তালিকা নেই। অ্যাপের আইডি `com.biologypathshala.app` স্টোরে প্রকাশের পর আর বদলানো যায় না।
