---
paths:
  - "src/features/**/components/**"
  - "src/features/**/hooks/**"
  - "src/shared/hooks/**"
---

# المكونات والـ Hooks

## المسؤولية الواحدة
- المسؤولية = سبب واحد للتغيير. اختبار: صف المكون بجملة واحدة بدون "و".
- مكون يستدعي hook بيانات ويعرضها عرضًا بسيطًا = مسؤولية واحدة، ومقبول.
- إشارات التقسيم (ليست حدودًا صارمة): > ~150 سطر، أو > ~7 props، أو حالات loading/error/empty/success كلها inline بتفصيل، أو JSX متداخل أكثر من 3–4 مستويات.
- لا تقسّم مبكرًا: مكون ≤ ~80 سطر بغرض واحد واضح يبقى. لا مكونات من سطرين تُستخدم مرة واحدة. لا تمرّر props عبر طبقات وسيطة (استخدم composition).

## متى hook ومتى مكون
- JSX/عرض لجزء مستقل ← مكون. state+handlers+effects مترابطة بغرض واحد ← custom hook. حساب نقي بدون React ← دالة في `utils/`.
- الـ hook لا يرجع JSX. منطق صغير (< ~10 أسطر) لمكون واحد يبقى داخله.
- سمِّ الـ hook بالغرض (`useOrderFilters`, `useRowSelection`)، لا بالصفحة أو "Logic" (`useOrdersPage`, `useOrdersLogic`). ممنوع الـ god hook الذي يجمع كل منطق مكون كبير ويرجع عشرات القيم؛ سطح الإرجاع ≈ حتى 6 عناصر، وإلا قسّمه بالغرض.

## React
- المكونات pure (متوافقة مع React Compiler): لا mutation ولا side effects ولا قراءة `ref.current` أثناء الـ render.
- لا `useMemo`/`useCallback`/`memo` يدوية بدون سبب مقيس.
- لا `useEffect` لقيمة مشتقة أو لحدث مستخدم أو لجلب بيانات. الـ effect للمزامنة مع نظام خارجي فقط، مع cleanup. للقراءة من آخر props داخل effect استخدم `useEffectEvent`.
- composition (`children`/slots) قبل إضافة props. variants بدل booleans المتعددة.
- لا تعرّف مكونًا داخل مكون. `key` ثابت وفريد (لا index لقوائم متغيرة).
- `ref` كـ prop عادي (React 19)، بدون `forwardRef` في الكود الجديد.
- لا تنسخ props إلى state؛ للتصفير استخدم `key`.
- كل مكون يعرض بيانات async يعالج: loading / error / empty / success. القوائم ذات الفلاتر: `useQuery` + `keepPreviousData` (ليس `useSuspenseQuery`).
- الأدوات المتقدمة (Suspense، `useTransition`، `useDeferredValue`، `useOptimistic`، `<Activity>`) تُستخدم فقط حسب جدول القرار.

التفاصيل: اقرأ `docs/04-component-patterns.md` (القسم 11 لتقسيم المسؤوليات) و`docs/05-hooks.md`، وللأدوات المتقدمة `docs/08-advanced-react-apis.md`، وللأداء `docs/09-performance.md`.
