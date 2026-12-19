# تفعيل حسابات Google وFacebook

الموقع يستخدم Supabase Auth مع PKCE. الأزرار تظهر لكنها لا تفتح دخولًا وهميًا قبل تفعيل المزودين.

1. أنشئ مشروع Supabase مستقلًا أو حدّد مشروع المصادقة المخصص للموقع.
2. من Authentication > URL Configuration اضبط Site URL إلى https://technologyminute.github.io/ وأضف https://technologyminute.github.io/index.html وكذلك https://technologyminute.github.io/ إلى Redirect URLs.
3. أنشئ OAuth Web Client في [Google Cloud](https://console.cloud.google.com/apis/credentials). أضف رابط callback الذي يعرضه Supabase في إعدادات Google.
4. أنشئ تطبيق Facebook Login من [Meta Developers](https://developers.facebook.com/apps/). أضف callback ذاته الخاص بالمشروع وفعّل صلاحية البريد حسب [إرشادات Supabase](https://supabase.com/docs/guides/auth/social-login/auth-facebook).
5. في Supabase > Authentication > Sign In / Providers أدخل Client ID وClient Secret لكل مزود، وفعّل المزود. لا تخزن الأسرار في GitHub.
6. في auth-config.js ضع URL ومفتاح Supabase **publishable / anon** فقط، واضبط google أو facebook على true عند اكتمال إعداد المزود.
7. احفظ الملف على main، ثم اختبر تسجيل حساب جديد بواسطة كل مزود، إعادة تحميل الصفحة، وتسجيل الخروج. بيانات الحساب الأساسية في Supabase والمفضلة في المتصفح.

[Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google) · [Facebook OAuth](https://supabase.com/docs/guides/auth/social-login/auth-facebook)


## مشروع الإنتاج

- المشروع: Technology Minute (cglbrluknvjrmgdfoajm)
- [إعدادات إعادة التوجيه](https://supabase.com/dashboard/project/cglbrluknvjrmgdfoajm/auth/url-configuration)
- [مزودو المصادقة](https://supabase.com/dashboard/project/cglbrluknvjrmgdfoajm/auth/providers)
- Callback: https://cglbrluknvjrmgdfoajm.supabase.co/auth/v1/callback
- Site URL: https://technologyminute.github.io/
- Redirect URL: https://technologyminute.github.io/index.html
- Privacy policy / deletion instructions: https://technologyminute.github.io/privacy.html

تم ربط URL والمفتاح العام. يتم قراءة حالة المزودين مباشرة من Auth settings. بعد حفظ اعتماد Google وFacebook في Supabase، تظهر الأزرار تلقائيًا عند الاتصال بالخدمة. لا حاجة لحفظ أي Client Secret في المستودع أو تعديل auth-config.js مرة أخرى.
