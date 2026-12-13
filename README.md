# CollabSpace Web

React 19 + TypeScript 7 + Vite 8 — بُني حسب قواعد `.claude/rules/`.

## التشغيل

```bash
corepack enable          # أو: npm i -g pnpm@12.23.0
pnpm install
pnpm dev                 # http://localhost:5173  (يمرّر /api إلى collabspace.huma-volve.com)
```

## السكربتات

| الأمر               | الوظيفة                                                      |
| ------------------- | ------------------------------------------------------------ |
| `pnpm typecheck`    | TypeScript strict                                            |
| `pnpm lint`         | oxlint (type-aware) + حدود المعمارية                         |
| `pnpm format:check` | Prettier                                                     |
| `pnpm test`         | Vitest + Testing Library + MSW + vitest-axe                  |
| `pnpm build`        | typecheck + إنتاج Vite                                       |
| `pnpm knip`         | كشف الكود/الاعتماديات غير المستخدمة                          |
| `pnpm e2e`          | Playwright (يبني ويشغّل preview)                              |
| `pnpm verify`       | كل الفحوصات بالتسلسل (typecheck→lint→format→test→build→knip) |
| `pnpm verify:full`  | `verify` + Playwright e2e                                    |

## وضع الديمو (بيانات تجريبية)

> **الأصل أن الموقع موقع production مربوط بالـ API الحقيقي** (الدخول، الداشبورد، المشاريع، المهام). الديمو نسخة منه ببيانات تجريبية، وُجدت لأن إنشاء المشاريع على السيرفر الحقيقي يحتاج حساب Administrator حقيقي. من يريد تجربة صلاحيات الأدمن (إنشاء مشروع ومهمة) يجرّبها من الديمو.

الديمو يشغّل واجهة API وهمية داخل المتصفح (MSW)، فيمكن تجربة كل الشاشات والأدوار بدون السيرفر الحقيقي.

```bash
pnpm dev:mock   # محليًا، ثم افتح /login
```

- **حسابات جاهزة** (كلها بكلمة السر `Demo@12345`): `admin@demo.com` (Administrator)، `pm@demo.com` (Project Manager)، `member@demo.com` (Team Member). تظهر كلها في صفحة الدخول بضغطة.
- **التسجيل يعمل:** الحساب الجديد Team Member، و"نسيت كلمة السر" يقبل الرمز `123456`.
- **الأدوار مثل السيرفر الحقيقي:** إنشاء مشروع للـ Administrator وProject Manager فقط (غيرهم 403).
- **البيانات تُحفظ في المتصفح** (إضافة مشروع/مهمة، نقل مهمة). الزر "Reset demo data" في الشريط العلوي يرجّعها للأصل.
- **لاختبار حالات الخطأ:** `localStorage.setItem('collabspace.demo-error', '500')` ثم أعد تحميل الصفحة (`removeItem` لإيقافه).
- الكود كله في `src/mocks` ويُحذف من أي بناء عادي (`__MOCK__` = false). لنشر نسخة ديمو: ضع `VITE_MOCK=true` وقت البناء.

الديمو يثبت أن الواجهة تعمل ببيانات واقعية الشكل، لكن أشكال الردود مبنية من توثيق OpenAPI وليست دليلًا على ما يرجعه السيرفر الحقيقي (انظر "حدود معروفة").

## ما المبني

| الصفحة                                                    | المسار                                      | الحالة                                            |
| --------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------- |
| تسجيل الدخول / إنشاء حساب / استعادة كلمة المرور (OTP)     | `/login` `/register` `/forgot-password`     | جاهزة، الدخول الحقيقي مجرَّب                        |
| الداشبورد                                                 | `/`                                         | جاهزة (بطاقات، مخطط، قوائم؛ Ask AI شكلية)         |
| المشاريع: قائمة، إضافة، تفاصيل (Overview / Tasks / Teams) | `/projects` `/projects/new` `/projects/:id` | جاهزة؛ الإضافة لـ Administrator / Project Manager |
| المهام (Kanban) وإنشاء مهمة                               | `/tasks` `/tasks/new`                       | جاهزة؛ سحب وإفلات + قائمة "Move to" للكيبورد      |

**مؤجّل (P1/P2):** ملفات المشروع، الإشعارات، الاجتماعات، محادثات المشروع، الملف الشخصي، التقارير، Ask AI، الدخول بـ Google. البحث والجرس في الهيدر شكليان حاليًا.

## حدود معروفة

- حساب الاختبار دوره `Team Member` وبلا مشاريع ولا مهام، فأشكال **عناصر** المشاريع والمهام والداشبورد مأخوذة من `api.json` ولم تُختبر على بيانات حقيقية. الـ parsing متسامح (عنصر شاذ يُسجَّل ويُتجاهل). التفاصيل في `docs/20` و`docs/21` داخل الـ Project.
- إنشاء المشاريع والمهام لم يُجرَّب على السيرفر الحقيقي (403 لهذا الحساب)؛ صيغة التواريخ المرسلة افتراض.
- `GET /projects` و`GET /tasks` بلا فلاتر في التوثيق: البحث والترتيب محليان، واللوحة تحمّل حتى 10 صفحات.
- تخزين الـ token في المتصفح (ADR 0001).
- الواجهة بالإنجليزية فقط حاليًا (المفاتيح جاهزة للترجمة وRTL عبر logical properties).

## البنية

```
src/
  app/        providers, router, main (تركيب فقط)
  routes/     صفحات رقيقة (بدون useQuery)
  features/   ميزات مستقلة، تُصدّر عبر index.ts فقط
  shared/     api, ui, lib, i18n, config (بدون اعتماد على features)
  test/       setup, MSW, utils
```

## النشر (Vercel)

`vercel.json` يمرّر `/api/*` إلى الـ API ويعيد باقي المسارات إلى `index.html` (SPA). المتغيّر `VITE_API_URL` الافتراضي `/api/v1`.

إعداد Vercel: Framework = Vite، Build = `pnpm build`، Output = `dist`. لا متغيّرات بيئة مطلوبة في Vercel: القيمة العامة `VITE_API_URL=/api/v1` موجودة في `.env.production` (ملف `.env.development` لا يُقرأ في بناء الإنتاج).

## التحقق قبل التسليم

```bash
pnpm verify        # typecheck, lint, format, test, build, knip
pnpm verify:full   # + Playwright e2e على نسخة الديمو (pnpm exec playwright install chromium أول مرة)
```

القرارات: `docs/adr/`.
