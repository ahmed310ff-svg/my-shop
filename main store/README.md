# متجر — Cloudflare Pages + D1

```
public/            ← الملفات الثابتة (Build output directory)
  index.html       ← المتجر (محمي: لازم تسجيل دخول)
  login.html       ← الدخول / حساب جديد
  _headers
  _routes.json
functions/         ← الـ backend (Pages Functions)
  _middleware.js
  api/ login.js register.js logout.js me.js
lib/auth.js        ← دوال مشتركة (لا يتم نشره كملف عام)
schema.sql         ← جداول D1
```

## إعداد Cloudflare (مرة واحدة)
1. **D1:** Storage & Databases ← D1 ← Create database ← الاسم `store-db`.
2. افتح القاعدة ← Console ← الصق محتوى `schema.sql` ← Execute.
3. **Pages:** Workers & Pages ← Create ← Pages ← Connect to Git ← اختار الريبو.
   - Framework preset: **None**
   - Build command: **(فاضي)**
   - Build output directory: **public**
4. بعد أول نشر: مشروع Pages ← Settings ← Bindings ← Add ← D1 database
   - Variable name: **DB** (بالحروف الكبيرة بالظبط)
   - Database: `store-db`
   - اعملها لـ Production (وPreview لو هتستخدمه).
5. Deployments ← Retry deployment (أو اعمل push جديد) عشان الـ binding يتفعل.

## لو ظهرت مشكلة
- `SERVER_ERROR` عند التسجيل: الـ binding ناقص أو اسمه مش `DB`، أو الجداول ما اتعملتش.
- Error 1102 (CPU limit) على الخطة المجانية: قلّل `ITERATIONS` في `lib/auth.js` (مثلاً 50000)، وامسح جدول users وسجل من جديد.
- الصفحة ما بتفتحش وبتحوّل للدخول على طول: تأكد إن الـ cookies مش محجوبة، وإنك على https.
