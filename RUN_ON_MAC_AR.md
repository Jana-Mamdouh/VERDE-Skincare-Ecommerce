# تشغيل المشروع على الماك

1. فك ضغط ملف ZIP وافتح فولدر skincare-store.
2. تأكد إن Node.js وnpm وMongoDB موجودين. لو عندك Docker Desktop افتحه وشغّل من داخل الفولدر:

   docker compose up -d

   أو شغّل MongoDB المحلي لو متسطب.

3. افتح Terminal داخل فولدر المشروع واكتب:

   npm run setup
   npm run dev

4. افتح في Chrome:

   http://localhost:3100

5. هتلاقي حساب الأدمن في ملف auth-service/.env بعد الـ setup، الإيميل admin@example.com والباسورد عشوائي. ما تشاركش الباسورد. العميل يعمل Sign up عادي.

لو عايز تشوف الواجهة بس من غير MongoDB:

   cd frontend
   npm ci
   npm run dev

هيظهر الكتالوج التجريبي، وتقدر تجرب البحث والسلة لكن الطلبات وتسجيل الدخول محتاجين الـ backend.

الـ backend شغال على ports 3000 (Gateway) و3001 (Auth) و3002 (Products). الواجهة على 3100. لإيقاف السيرفر اضغط Ctrl+C.
