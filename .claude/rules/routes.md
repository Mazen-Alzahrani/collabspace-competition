---
paths:
  - "src/routes/**"
  - "src/app/router/**"
---

# الـ Routes

## الـ route = تركيب فقط
**مسموح**: قراءة params/search params (عبر hooks الراوتر أو الـ feature)، تحديد layout وحدود Suspense/Error، loader/prefetch، `<title>`، ربط مكونات الـ features وتمرير props بينها، state تنسيقي صغير بين مكونين (مثل `selectedId`)، واستدعاء hooks من الـ feature لحالة الـ URL أو الحالة المحلية فقط (مثل `useOrderFilters`).

**ممنوع** داخل ملف الـ route:
- **أي استدعاء لـ `useQuery` / `useSuspenseQuery` / `useMutation`**، أو كتابة `queryFn`، أو تعريف query/mutation. قراءة البيانات مسؤولية مكونات الـ feature (والتعريف في `features/x/api/`).
- تحويل/فلترة/ترتيب/حساب بيانات أو تنسيق نصوص أو قواعد أعمال (→ `utils/` أو `select`).
- `useEffect` أو `useReducer` أو أكثر من `useState` لسلوك ميزة (→ hook مسمّى بالغرض أو مكون).
- handler فيه منطق (أكثر من استدعاء دالة أو اثنتين).
- JSX مفصّل لجدول أو فورم أو بطاقة (→ مكون في الـ feature).
- تعريف schemas/types/ثوابت الميزة.

**إشارات تقسيم**: الملف > ~60 سطر، أو أكثر من hookين للحالة، أو handler من أكثر من 3 أسطر.

عند استخراج hook: سمّه بالغرض (`useOrderFilters`)، لا بالصفحة (`useOrdersPage`). لا تنشئ hook واحدًا يجمع كل منطق الصفحة.
قراءة البيانات تتم في المكون الأقرب للعرض (`useSuspenseQuery`)، والـ route يكتفي بالـ prefetch في الـ loader.
إذا احتجت بيانات لـ: عنوان الصفحة ← `<title>` داخل المكون المالك للبيانات. 404/redirect ← في الـ loader. قرار تركيب ← مكون في الـ feature يقرأ البيانات.

## الراوتر
- كل route بـ lazy loading، ومعه error element وحالة pending.
- الـ auth guards في الراوتر (loader / `beforeLoad`) وليس داخل المكونات. هذا UX فقط؛ الصلاحيات الحقيقية في السيرفر.
- الحالة القابلة للمشاركة (فلتر، صفحة، تبويب) في search params، مُتحقَّق منها بـ Zod مع `.catch(default)`، وتغيير الفلتر يعيد الصفحة إلى 1.
- Layouts عبر nested routes (`<Outlet />`).
- Prefetch للبيانات والـ chunk عند hover/focus.
- عند تغيير الصفحة: حدّث `document.title` وانقل الـ focus (a11y).
- معالجة 404 و403 والخطأ العام بصفحات مصممة.

التفاصيل: اقرأ `docs/10-routing-code-splitting.md`، وقواعد التقسيم الكاملة في `docs/04-component-patterns.md` القسم 11.
