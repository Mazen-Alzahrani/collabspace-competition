---
paths:
  - "src/**/stores/**"
  - "src/**/*.store.ts"
  - "src/app/providers/**"
---

# الـ State العام (Zustand / Context)

- قبل إنشاء store: تأكد أن الحالة ما هي server state (→ Query) ولا URL state (→ search params) ولا form state (→ RHF) ولا قابلة للحساب من غيرها.
- Zustand: store لكل feature، الأكشنز داخل الـ store، و**دائمًا selector** (`useStore((s) => s.x)`). للاختيار المتعدد `useShallow`.
- صدّر hooks صغيرة (`useCartCount`) بدل تصدير الـ store الخام للمكونات.
- Context: للقيم نادرة التغير فقط (theme, locale, user). قسّمه حسب الاهتمام، وافصل state عن actions. غلّفه بـ hook يرمي خطأ لو ما في Provider.
- لا تخزن قيمًا مشتقة. خزّن المعرّف المحدد لا الكائن كله.
- لا بيانات حساسة (tokens) في `persist`/localStorage. **استثناء موثق:** الـ auth token فقط، حسب `docs/adr/0001-token-storage.md`.
- في الاختبارات: صفّر الـ store في `beforeEach`.

التفاصيل: اقرأ `docs/06-state-management.md`، وللقرار العام `docs/02-when-to-use-what.md`.
