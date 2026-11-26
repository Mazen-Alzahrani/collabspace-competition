---
paths:
  - "src/shared/**"
  - "src/features/**/index.ts"
  - "src/app/**"
---

# حدود المعمارية

- اتجاه الاعتماد: `shared ← features ← routes/app`. `shared` لا يستورد من `features`/`routes`/`app` أبدًا.
- الـ feature تستورد من feature ثانية عبر `@/features/<name>` (الـ `index.ts`) فقط، بدون deep imports.
- داخل نفس الـ feature استخدم مسارات نسبية، وبين الطبقات استخدم alias `@/`.
- `index.ts` يصدّر فقط ما يحتاجه الخارج. اللي ما يتصدّر = private.
- لا barrel files (`index.ts`) داخل المجلدات الفرعية للـ feature.
- لا تنقل كود لـ `shared` إلا لو استُخدم في 3 أماكن وما فيه منطق خاص بميزة.
- `app/` للتركيب فقط (providers، router، تهيئة)، بدون منطق ميزات.

التفاصيل والأمثلة: اقرأ `docs/01-project-structure.md` عند الحاجة.
