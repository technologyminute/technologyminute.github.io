# خطوات تفعيل المصادقة

المشروع: Technology Minute — cglbrluknvjrmgdfoajm

## 1. رابط العودة في Supabase

افتح Authentication > URL Configuration:

https://supabase.com/dashboard/project/cglbrluknvjrmgdfoajm/auth/url-configuration

- Site URL: https://technologyminute.github.io/
- Redirect URLs: https://technologyminute.github.io/index.html
- يمكن إضافة https://technologyminute.github.io/ أيضًا.
- رابط OAuth callback للمزودين: https://cglbrluknvjrmgdfoajm.supabase.co/auth/v1/callback

## 2. Google

- افتح https://console.cloud.google.com/apis/credentials وسجل الدخول بحسابك.
- اختر أو أنشئ مشروع Technology Minute، واضبط Google Auth Platform (Branding/Audience).
- أنشئ OAuth Client من نوع Web application.
- Authorized JavaScript origins: https://technologyminute.github.io
- Authorized redirect URIs: https://cglbrluknvjrmgdfoajm.supabase.co/auth/v1/callback
- انسخ Client ID وClient Secret إلى Google provider ضمن Authentication > Sign In / Providers في Supabase. احفظ وشغّل المزود.
- اختبر بحساب مسموح به في وضع الاختبار. للنشر العام، اضبط Audience إلى External وانشر التطبيق وأكمل أي تحقق تطلبه Google.

الدليل الرسمي: https://supabase.com/docs/guides/auth/social-login/auth-google

## 3. Facebook

- افتح https://developers.facebook.com/apps/ وأنشئ تطبيق Technology Minute يدعم Facebook Login.
- في إعدادات Facebook Login، أضف Valid OAuth Redirect URI: https://cglbrluknvjrmgdfoajm.supabase.co/auth/v1/callback
- أضف صفحة الخصوصية https://technologyminute.github.io/privacy.html وتعليمات حذف البيانات المنشورة فيها. اضبط نطاق التطبيق والموقع كما يطلب Meta.
- انسخ App ID وApp Secret إلى Facebook provider في Supabase، وفعل إذن email المطلوب للمصادقة.
- اختبر مع دور مسموح به أولًا، ثم أكمل متطلبات النشر العام أو مراجعة التطبيق في Meta عند ظهورها.

الدليل الرسمي: https://supabase.com/docs/guides/auth/social-login/auth-facebook

## 4. الاختبار النهائي

1. افتح https://technologyminute.github.io/index.html واختر دخول / تسجيل.
2. ستُفعّل الأزرار تلقائيًا عند اكتشاف المزود في إعدادات Supabase.
3. جرّب مستخدمًا جديدًا، وافحص Authentication > Users.
4. أعد تحميل الصفحة للتحقق من الجلسة، ثم سجل الخروج واختبر الدخول من جديد.
5. لا تضف Client Secret أو App Secret أو Service Role إلى GitHub. موقع Pages يستخدم مفتاح publishable العام الموجود أصلًا.

لوحة المزودين: https://supabase.com/dashboard/project/cglbrluknvjrmgdfoajm/auth/providers
