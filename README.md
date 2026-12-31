# بيتك مصري | Baytak Masry

موقع ويب متكامل لمطعم مصري للأكل البيتي الأصيل (**كشري، ملوخية، محشي، فطير مشلتت، رز بلبن**) بتصميم **زجاجي شفاف (Glassmorphism)** دافئ وألوان ترابية مصرية (**أحمر طوبي، بيج، بني غامق، ولمسة ذهبي**) وبخط **Cairo** مع دعم كامل للغة العربية واتجاه **RTL**.

---

## الصفحات والملفات المنفصلة

- **الصفحة الرئيسية:** `index.html`
- **صفحة المنيو (مع فلتر الأقسام والسلة):** `menu.html`
- **صفحة عننا:** `about.html`
- **صفحة حجز الترابيزات:** `reservation.html`
- **صفحة تواصل معنا (العنوان، الخريطة، الواتساب، وفورم رسالة):** `contact.html`
- **لوحة الإدارة (عرض كل الطلبات والحجوزات والرسائل):** `admin.html`
- **ملف الـ CSS الموحّد بالكامل:** `css/styles.css`
- **ملف الـ JavaScript الموحّد بالكامل:** `js/app.js`
- **صور الأكل عالية الجودة ومحسّنة:** `assets/`
- **السيرفر وقاعدة البيانات:** `server/server.js` و `server/db.js`

---

## تشغيل الموقع والسيرفر محلياً

```bash
cd server
npm install
npm start
```

بعد التشغيل افتح:
- الموقع: `http://localhost:3000`
- المنيو: `http://localhost:3000/menu.html`
- عننا: `http://localhost:3000/about.html`
- الحجز: `http://localhost:3000/reservation.html`
- تواصل معنا: `http://localhost:3000/contact.html`
- لوحة الإدارة: `http://localhost:3000/admin.html`

> **كلمة مرور الإدارة الافتراضية:** `baytak2026` (يُنصح بتغييرها عبر متغير البيئة `ADMIN_PASSWORD` عند الرفع أونلاين).

---

## مسارات الـ API في السيرفر

| المسار | الوصف |
|---|---|
| `GET /api/health` | فحص حالة السيرفر وعدد السجلات |
| `GET /api/menu` | جلب المنيو الكامل (مع إمكانية الفلترة `?category=غدا`) |
| `POST /api/orders` | تسجيل طلب جديد من السلة (يحسب الإجمالي على السيرفر) |
| `POST /api/reservations` | تسجيل حجز ترابيزة جديد مع التحقق من البيانات |
| `POST /api/messages` | حفظ رسالة جديدة من صفحة تواصل معنا |
| `POST /api/admin/login` | تسجيل دخول الإدارة وإصدار توكن آمن |
| `GET /api/admin/summary` | جلب كل الطلبات والحجوزات والرسائل والإحصائيات |
| `PATCH /api/admin/:type/:id` | تحديث حالة طلب أو حجز أو رسالة |
| `DELETE /api/admin/:type/:id` | حذف سجل |
| `GET /api/admin/export/:type` | تصدير البيانات كملف Excel (`CSV` يدعم العربي) |

---

## الرفع أونلاين مجاناً (Render / Railway)

المشروع جاهز للرفع بضغطة واحدة عبر ملف `render.yaml` أو `Dockerfile`:
1. ادخل على [Render.com](https://render.com) → **New → Blueprint**.
2. اختر مستودع `hamoeltrki-pixel/baytak-masry`.
3. اضبط `ADMIN_PASSWORD` حسب رغبتك وسيقوم Render بتشغيل الموقع والسيرفر معاً على رابط واحد عام `https://...onrender.com`.
4. إذا رفعت الواجهة على **GitHub Pages** بشكل منفصل، افتح `admin.html` واضغط **«إعدادات السيرفر»** وأدخل رابط Render.
