---
paths:
  - "src/shared/ui/**"
---

# مكتبة الـ UI الداخلية

- بدون منطق أعمال، وبدون API calls، وبدون استيراد من `features/`.
- Accessible by default: ابنِ فوق Radix / React Aria للمكونات المعقدة (Dialog، Select، Tabs، Menu).
- API متسقة: `variant`, `size`, `className` (يُدمج بـ `cn()`), `asChild`, و`ref` كـ prop.
- variants عبر `cva`. ألوان ومسافات من tokens فقط، بدون قيم hex أو px مكتوبة داخل المكون.
- كل مكون يغطي: disabled / loading / error / `focus-visible`.
- RTL: logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`) وعكس الأيقونات الاتجاهية.
- أيقونة زخرفية `aria-hidden`، وزر أيقونة وحدها `aria-label`.
- عناصر دلالية (`button`/`a`) وليس `div onClick`.
- مكون جديد = اختبار a11y (`vitest-axe`) + story إن وُجد Storybook.

التفاصيل: اقرأ `docs/14-styling-and-design-system.md` و`docs/15-accessibility-and-i18n.md`.
