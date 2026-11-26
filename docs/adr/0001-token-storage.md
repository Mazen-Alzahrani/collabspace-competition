# 0001: تخزين الـ auth token في المتصفح

- **الحالة:** مقبول — 2026-11-26
- **السياق:** الـ API يرجع Bearer token في JSON (`data.token`) بدون cookie موثق، ومتطلبات المشروع/التصميم تشمل "Remember Me" وحقل `remember` في `LoginRequest`. `docs/16` و`rules/state-stores` يمنعان tokens في localStorage/persist.
- **القرار:** نتبع متطلبات المشروع. الـ token يُحفظ في `localStorage` عند اختيار Remember Me، وفي `sessionStorage` عند عدمه، ويُقرأ إلى الذاكرة عند الإقلاع. هذا **استثناء موثق** من القاعدة، ولا يُعمَّم على بيانات أخرى.
- **البدائل:** cookie HttpOnly (غير متاح من جهة الـ API)؛ token في الذاكرة فقط (يضيع عند refresh ولا يدعم Remember Me).
- **العواقب والتخفيف:**
  - أي XSS قد يسرق الـ token → لا `dangerouslySetInnerHTML` بدون DOMPurify، وCSP صارم، وتقليل الاعتماديات.
  - التخزين والقراءة عبر وحدة واحدة فقط (`features/auth`) — لا وصول مباشر لـ `localStorage` من أي مكان آخر.
  - عند 401 أو logout: مسح المفتاح من الـ storage + `queryClient.clear()` + تصفير الـ stores.
  - لا نفك JWT في العميل لقرارات أمنية، ولا نخزن بيانات المستخدم الحساسة معه.
  - القيمة المخزنة تُتحقق بـ Zod عند القراءة.
