---
paths:
  - "src/**/schemas/**"
  - "src/**/*Form*.tsx"
  - "src/**/*.schema.ts"
---

# الفورمز والـ Schemas

- فورم بسيط (1–3 حقول): form `action` + `useActionState` أو `useState`. غير ذلك: React Hook Form + Zod.
- Zod schema واحد هو مصدر الـ types والـ validation (`z.infer`/`z.input`/`z.output`). لا types مكررة.
- `defaultValues` دائمًا. uncontrolled عبر `register`، و`Controller` فقط لمكونات UI المضبوطة.
- `useWatch({ name })` بدل `watch()` الكامل.
- أخطاء السيرفر تُربط بالحقول عبر `setError`، والعامة عبر `root`.
- عطّل زر الإرسال أثناء `isSubmitting`.
- `useFieldArray`: `key={field.id}` وليس index.
- كل حقل: label مرتبط (`useId`)، `aria-invalid`، `aria-describedby` لرسالة الخطأ.
- رسائل التحقق عبر i18n، لا نصوص ثابتة.
- لا تخزن حالة الفورم في Zustand/Context.

التفاصيل: اقرأ `docs/11-forms-and-validation.md`، وللأنواع `docs/03-typescript.md`.
