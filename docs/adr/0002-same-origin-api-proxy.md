# 0002: استدعاء الـ API عبر مسار same-origin (`/api`)

- **الحالة:** مقبول — 2026-11-26
- **السياق:** الـ API على `collabspace.huma-volve.com` ولم نتمكن من التحقق من إعدادات CORS لديه.
- **القرار:** التطبيق يستدعي `VITE_API_URL=/api/v1` (نسبي). في التطوير يمرّره Vite proxy، وفي الإنتاج `vercel.json` rewrites إلى `https://collabspace.huma-volve.com/api/*`. لا حاجة لـ CORS.
- **العواقب:** إن سمح الـ API بـ CORS لاحقًا يمكن تغيير `VITE_API_URL` إلى الرابط الكامل بدون تغيير كود. المرور عبر proxy يضيف قفزة شبكة صغيرة على Vercel.
