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

القرارات: `docs/adr/`.
