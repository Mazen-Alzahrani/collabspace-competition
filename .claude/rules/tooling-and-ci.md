---
paths:
  - "vite.config.ts"
  - "eslint.config.js"
  - "tsconfig*.json"
  - ".github/workflows/**"
  - "package.json"
---

# الأدوات والـ CI

- TypeScript strict كامل (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`). لا تُخفَّف الصرامة بدون ADR.
- Linter: oxlint (`.oxlintrc.json`) مع قواعد hooks وa11y وحدود المعمارية (`no-restricted-imports` بصيغة `regex` لأن `group` لا يطابق بادئة `@/`)، والـ typecheck عبر `tsc` (TypeScript 7). لا تعطّل قاعدة لتمرير الكود. ESLint + typescript-eslint يحتاج طبقة توافق TS 6 (انظر `docs/17`).
- tsconfig بدون `baseUrl` (محذوف في TS 7): `"paths": { "@/*": ["./src/*"] }` و`resolve.tsconfigPaths: true` في Vite 8.
- React Compiler مفعّل عبر `react()` ثم `babel({ presets: [reactCompilerPreset()] })` (Vite 8 + plugin-react 6). الشكل القديم `react({ babel: ... })` يُتجاهل. لا تعطّله لمكون إلا بـ `"use no memo"` مع TODO.
- pnpm مع `--frozen-lockfile` في CI. اعتماديات جديدة تحتاج تبريرًا (حجم، صيانة، أمان). الإصدارات مثبّتة بدون `^`، و`minimumReleaseAge` مفعّل في `pnpm-workspace.yaml`.
- ترتيب الـ CI: typecheck ← lint ← format:check ← test ← build ← knip، ثم e2e.
- `sourcemap: 'hidden'` (ترفع لأداة المراقبة فقط).
- أي قرار معماري جديد يُسجل في `docs/adr/`.

التفاصيل: اقرأ `docs/17-tooling-and-ci.md` و`docs/09-performance.md` (الـ Compiler) و`docs/16-security.md` (supply chain).
