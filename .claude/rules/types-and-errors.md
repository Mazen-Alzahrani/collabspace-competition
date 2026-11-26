---
paths:
  - "src/**/types/**"
  - "src/shared/lib/**"
  - "src/shared/config/**"
  - "src/app/main.tsx"
---

# الأنواع والأخطاء والإعدادات

- بدون `any` و`@ts-ignore` و`!` و`enum`. استخدم `unknown` + narrowing، وunion/`as const`.
- أي بيانات خارجية (API، storage، URL، postMessage) تُتحقق بـ Zod. الأنواع تُشتق بـ `z.infer`.
- `import type` للأنواع. unions مميّزة بدل booleans المتعددة، مع فحص شمولية (`assertNever`).
- الأخطاء: `AppError` مع `kind`، والتحويل من `ApiError` في نقطة واحدة. رسالة المستخدم من `kind` عبر i18n، لا `error.message` الخام.
- لا `catch {}` فارغ، ولا `console.log`؛ استخدم `logger` (لا تستدعِ Sentry مباشرة). لا بيانات شخصية في الـ logs.
- `createRoot` يمرّر `onCaughtError` و`onUncaughtError` و`onRecoverableError` إلى `logger`.
- متغيرات البيئة تُقرأ فقط عبر `shared/config/env.ts` (متحقَّق منه بـ Zod). أي `VITE_*` عام، فلا أسرار.

التفاصيل: اقرأ `docs/03-typescript.md` و`docs/12-error-handling-and-logging.md` و`docs/16-security.md`.
