---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "src/test/**"
  - "e2e/**"
---

# الاختبارات

- اختبر سلوك المستخدم، لا تفاصيل التنفيذ (state الداخلي، عدد الـ renders، أسماء hooks).
- أولوية الـ queries: `getByRole` (مع name) ← `getByLabelText` ← `getByText` ← `getByTestId` كآخر حل.
- `userEvent` وليس `fireEvent`. العناصر async بـ `findBy*`. لا `sleep` ولا timeouts عشوائية.
- الـ render عبر `renderWithProviders` (QueryClient جديد لكل اختبار مع `retry: false`).
- الشبكة عبر MSW (`server.use(...)` لتجاوز السلوك)، بدون mock لـ `fetch` يدويًا. في MSW 3 خيار الطلبات غير المعالجة اسمه `onUnhandledFrame` (كان `onUnhandledRequest` في v2).
- غطِّ حالات الخطأ والفراغ والتحميل، لا الحالة السعيدة فقط.
- اسم الاختبار يصف السلوك. اختبار واحد = سلوك واحد. لا اعتماد بين الاختبارات.
- صفّر Zustand stores وlocalStorage بين الاختبارات.
- bug fix = اختبار يفشل قبل الإصلاح ويمر بعده.
- E2E (Playwright): مسارات حرجة فقط، وselectors بالـ role/label.
- فحص a11y عبر `expectNoA11yViolations(container)` من `@/test/axe` (يعرض تفاصيل المخالفات).
- `vi.fn` يحتاج type parameters (قاعدة lint): `vi.fn<() => void>()`.

التفاصيل: اقرأ `docs/13-testing.md`.
