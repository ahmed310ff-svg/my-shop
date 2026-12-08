# متجر — Cloudflare Pages + D1 (+ لوحة تحكم أدمن)

```
public/            ← الملفات الثابتة (Build output directory)
  index.html       ← المتجر (محمي: لازم تسجيل دخول) — بيقرأ المنتجات من /api/products
  admin.html       ← لوحة التحكم (محمي: لازم تسجيل دخول + is_admin = 1)
  login.html       ← الدخول / حساب جديد
  _headers
  _routes.json
functions/         ← الـ backend (Pages Functions)
  _middleware.js
  api/
    login.js register.js logout.js me.js
    products.js    ← قائمة المنتجات المتاحة (عام)
    order.js       ← إنشاء طلب جديد (محمي بتسجيل الدخول)
    admin/
      _middleware.js  ← بوابة: لازم is_admin = 1
      stats.js        ← إحصائيات عامة
      orders.js, orders/[id].js      ← قائمة/تفاصيل/تغيير حالة الطلبات
      products.js, products/[id].js  ← إضافة/تعديل/حذف منتجات
      users.js, users/[id].js        ← عرض المستخدمين + تعيين/إلغاء أدمن + حذف
lib/auth.js        ← دوال مشتركة (لا يتم نشره كملف عام)
schema.sql          ← الجداول الكاملة (لتنصيب جديد بالكامل)
migration_admin.sql ← لو عندك قاعدة شغالة فعلاً وعايز تضيف نظام الأدمن عليها
```

## لو المشروع شغال عندك فعلاً (عندك يوزرز مسجلين بالفعل)

1. **D1 Console** → افتح قاعدة `store-db` → الصق محتوى `migration_admin.sql` بالكامل → **Execute**.
   - ده هيضيف عمود `is_admin`، وجداول `products` و`orders` و`order_items`، وهيحط فيها الـ 12 منتج اللي كانوا مكتوبين جوه الكود قبل كده.
2. في آخر سطر بملف الـ migration فيه:
   ```sql
   UPDATE users SET is_admin = 1 WHERE id = '1234567';
   ```
   شيل الـ `--` من قبله، وغيّر الرقم لرقم الـ ID بتاعك اللي بتسجل دخول بيه، وشغّله لوحده في الـ Console عشان تبقى أدمن.
3. ارفع كل الملفات الجديدة في الريبو بتاعك على GitHub (استبدل القديمة بالكامل بنفس المسارات).
4. Cloudflare هيعمل Deploy تلقائي، أو اعمل Retry deployment لو مستني.
5. افتح `/admin.html` وانت مسجل دخول بالحساب اللي عملته أدمن.

## تنصيب جديد من الصفر

1. **D1:** Storage & Databases ← D1 ← Create database ← الاسم `store-db`.
2. افتح القاعدة ← Console ← الصق محتوى `schema.sql` ← Execute.
3. **Pages:** Workers & Pages ← تبويب **Pages** ← Create application ← Connect to Git ← اختار الريبو.
   - Framework preset: **None**
   - Build command: **(فاضي)**
   - Build output directory: **public**
4. بعد أول نشر: مشروع Pages ← Settings ← Bindings ← Add ← D1 database
   - Variable name: **DB** (بالحروف الكبيرة بالظبط)
   - Database: `store-db`
   - اعملها لـ Production (وPreview لو هتستخدمه).
5. Deployments ← Retry deployment (أو اعمل push جديد) عشان الـ binding يتفعل.
6. سجّل حساب عادي من `/login.html`، بعدين من D1 Console:
   ```sql
   UPDATE users SET is_admin = 1 WHERE id = 'رقمك';
   ```

## إزاي الطلبات بقت شغالة

الطلبات بقت بتتخزن في D1 (جدول `orders` + `order_items`) بدل Google Sheets. زر "إرسال الطلب عبر واتساب" لسه شغال زي ما هو كخيار إضافي للعميل.

## لو ظهرت مشكلة

- `SERVER_ERROR` عند التسجيل أو الطلب: الـ binding ناقص أو اسمه مش `DB`، أو الجداول ما اتعملتش.
- `FORBIDDEN` عند فتح `/admin.html` أو أي `/api/admin/*`: الحساب اللي داخل بيه مش `is_admin = 1`.
- Error 1102 (CPU limit) على الخطة المجانية: قلّل `ITERATIONS` في `lib/auth.js` (مثلاً 50000)، وامسح جدول users وسجل من جديد.
- الصفحة ما بتفتحش وبتحوّل للدخول على طول: تأكد إن الـ cookies مش محجوبة، وإنك على https.
