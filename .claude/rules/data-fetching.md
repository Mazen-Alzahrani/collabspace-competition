---
paths:
  - "src/**/api/**"
  - "src/**/*.queries.ts"
  - "src/**/*.mutations.ts"
  - "src/**/*.api.ts"
---

# جلب البيانات (TanStack Query)

- 3 طبقات: HTTP client (`shared/api/http.ts`) ← دوال API (fetch + Zod parse) ← query hooks.
- المكونات لا تستدعي `fetch`/`axios` مباشرة، ولا `useEffect` للجلب.
- Query keys من factory واحد لكل feature (`orderKeys`)، والـ options عبر `queryOptions()`.
- مرّر `signal` من `queryFn` إلى `fetch` دائمًا.
- كل استجابة تُتحقق بـ Zod قبل ما تدخل التطبيق، وحوّل DTO إلى domain model هنا (لا تسرّب شكل الباك إند للـ UI).
- `invalidateQueries` بمفتاح محدد، لا بدون مفتاح.
- لا تنسخ `data` إلى `useState`؛ استخدم `select` للاشتقاق.
- تجنب الـ waterfalls: استعلامات مستقلة بالتوازي، وprefetch في loader الراوتر.
- قائمة بفلاتر/ترقيم: `useQuery` + `placeholderData: keepPreviousData` وعالج الحالات الأربع (loading/error/empty/success) داخل المكون. **لا `useSuspenseQuery` للقوائم**: `keepPreviousData` لا يعمل معه فيعود الـ fallback عند كل تغيير مفتاح (TypeScript لا يحذّر). `useSuspenseQuery` للتفاصيل ذات المفتاح الثابت فقط.
- `exactOptionalPropertyTypes` مفعّل: لا تمرّر `undefined` لخصائص `fetch`؛ استخدم spread مشروط `...(cond && { body })`.
- Optimistic update فقط للتفاعلات الخفيفة، مع rollback في `onError`.
- بيانات السيرفر لا تُخزن في Zustand/Context.

التفاصيل والأمثلة: اقرأ `docs/07-data-fetching.md` قبل إنشاء أو تعديل query/mutation جديد.
