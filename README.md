# لوحة إدارة تقنية في دقيقة

[فتح الموقع](https://technologyminute.github.io/index.html)

| المهمة | فتح الإدارة |
| --- | --- |
| إضافة أو تعديل أو حذف فيديو | [تشغيل إدارة الفيديوهات](https://github.com/technologyminute/technologyminute.github.io/actions/workflows/manage-videos.yml) |
| تعديل قائمة الفيديوهات يدويًا | [videos.json](https://github.com/technologyminute/technologyminute.github.io/edit/main/videos.json) |
| إدارة المصادر | [sources.json](https://github.com/technologyminute/technologyminute.github.io/edit/main/sources.json) |
| متابعة حالة المصادر | [news-status.json](https://github.com/technologyminute/technologyminute.github.io/blob/main/news-status.json) |
| تحديث الأخبار الآن | [News workflow](https://github.com/technologyminute/technologyminute.github.io/actions/workflows/news.yml) |
| كتابة مقال تحريري أصلي | [editorial.json](https://github.com/technologyminute/technologyminute.github.io/edit/main/editorial.json) |
| مراجعة نشر الموقع | [Actions](https://github.com/technologyminute/technologyminute.github.io/actions) |
| إعداد دخول المستخدمين | [AUTH-SETUP.md](AUTH-SETUP.md) |

الإدارة تتم بحساب GitHub لديه صلاحية الكتابة. في إدارة الفيديوهات اختر **Run workflow** ثم فرع main والتشغيل المطلوب. عملية upsert تضيف الفيديو أو تعدل فيديو موجودًا له نفس الرابط. تُحدّث الأخبار كل نصف ساعة بحسب المصادر المتاحة. قد تتأخر عمليات GitHub المجدولة.

## المقالات

يفتح كل عنوان صفحة مستقلة داخل الموقع تعرض البيانات والمقتطف القصير من موجز الناشر. يمكن اختيار عرض المصدر داخل إطار إذا سمح الناشر، أو فتح المصدر الأصلي. لا تنسخ نصوص الأخبار كاملة دون ترخيص. أضف نصك التحريري الأصلي في editorial.json باستخدام معرّف article_id من news.json، ومصفوفة paragraphs لمحتوى الخبر.

مثال لبنية ملف التحرير (استبدل المعرّف بمُعرّف خبر حقيقي واكتب محتوى أصليًا):

```json
{"article-id":{"paragraphs":["فقرة تحريرية أصلية"]}}
```

## ملاحظة

لا توجد لوحة تعديل عامة على الموقع. مفاتيح OAuth السرية تبقى لدى مزود المصادقة ولا تُحفظ هنا.


[خارطة التطوير والبنية المعتمدة](ROADMAP.md) · [RSS](https://technologyminute.github.io/feed.xml)


## V7 Global Edition

- [Private write-authorized advertising management](https://github.com/technologyminute/technologyminute.github.io/actions/workflows/manage-ads.yml)
- [V7 operations guide](V7-OPERATIONS.md)
- [Site](https://technologyminute.github.io/)
