# CollabSpace Web

منصة إدارة مشاريع/مهام/اجتماعات/محادثات/تقارير/AI لمسابقة React (مدة التنفيذ ~40 ساعة).
الرد على صاحب المشروع بالعربية (لهجة سعودية بسيطة)، والكود والتعليقات والـ commits بالإنجليزية.

## المصادر

- القواعد المختصرة في `.claude/rules/*.md` (تُحمَّل تلقائيًا حسب المسار). تفاصيلها في `docs/01..18` داخل Project "React Compatition" على claude.ai (غير منسوخة هنا).
- حدود الـ API والنطاق (P0/P1/P2) في `docs/19-api-contract-and-scope.md` داخل الـ Project.
- القرارات المعمارية في `docs/adr/`. أي قرار جديد = ADR جديد.

## الأوامر

`pnpm dev` · `pnpm typecheck` · `pnpm lint` · `pnpm format:check` · `pnpm test` · `pnpm build` · `pnpm knip` · `pnpm e2e`
قبل أي تسليم يمرّ بالترتيب: typecheck ← lint ← format:check ← test ← build.

## الـ API

- Base: `VITE_API_URL=/api/v1` (same-origin عبر Vite proxy و`vercel.json`، انظر ADR 0002). Spec: https://collabspace.huma-volve.com/docs/api.json
- كل الاستجابات `{ success, message, data }`؛ أخطاء التحقق 422 بصيغة `{ message, errors }`.
- Auth: `Authorization: Bearer`. تخزين الـ token استثناء موثق في ADR 0001 (وحدة واحدة داخل `features/auth`).

## قواعد لا تُكسر

- `shared ← features ← routes/app`؛ الـ lint يفرضها (regex في `.oxlintrc.json`). لا تعطّل قاعدة لتمرير الكود.
- الـ route تركيب فقط: لا `useQuery` داخل `src/routes`.
- كل استجابة API تُتحقق بـ Zod داخل `features/<name>/api/` قبل دخولها للتطبيق.
- لا نصوص ثابتة في JSX (i18n)، ولا ألوان hex داخل المكونات (tokens في `global.css`)، ولا `any`/`enum`/`!`.
- لا `useMemo`/`useCallback` يدوية (React Compiler مفعّل).
- اعتماديات جديدة: إصدار مثبّت بدون `^`، مع تبرير.

## الأولويات

P0 أولًا: auth ← app shell/dashboard ← projects ← tasks (Kanban). ما لا يدعمه الـ API (DM، مكالمات، threads، فيديو/transcript الاجتماعات، فورم التقارير) يُعرض كـ UI معطّل/Coming soon ولا يُبنى له mock خفي.
