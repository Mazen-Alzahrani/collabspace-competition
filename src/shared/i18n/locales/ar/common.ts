export const common = {
  appName: 'CollabSpace',
  loading: 'جارٍ التحميل…',
  actions: {
    retry: 'حاول مرة أخرى',
    goHome: 'الذهاب إلى الرئيسية',
  },
  errors: {
    title: 'حدث خطأ ما',
    unauthenticated: 'انتهت جلستك. سجّل الدخول من جديد.',
    forbidden: 'ليست لديك صلاحية للقيام بذلك.',
    notFound: 'لم نتمكن من العثور على ما تبحث عنه.',
    validation: 'تحقق من الحقول المميّزة.',
    network: 'مشكلة في الاتصال. تحقق من الإنترنت وحاول مرة أخرى.',
    server: 'واجه الخادم مشكلة. حاول مرة أخرى بعد قليل.',
    unknown: 'حدث أمر غير متوقع.',
  },
  notFound: {
    title: 'الصفحة غير موجودة',
    description: 'الصفحة التي تبحث عنها غير موجودة.',
  },
} as const;
