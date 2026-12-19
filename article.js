const $=s=>document.querySelector(s);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const en=read('en',false),t=(a,b)=>en?b:a;
document.documentElement.dir=en?'ltr':'rtl';document.documentElement.lang=en?'en':'ar';document.documentElement.classList.toggle('light',!read('dark',true));
$('#brand').textContent=t('تقنية في دقيقة','Tech in a Minute');$('#back').textContent=t('العودة للأخبار','Back to news');$('#status').textContent=t('جارٍ تحميل الخبر…','Loading story…');$('#embed').textContent=t('عرض الخبر كاملاً هنا','View full source here');$('#original').textContent=t('المصدر الأصلي ↗','Original source ↗');$('#share').textContent=t('مشاركة','Share');$('#notice').textContent=t('المقتطف من موجز المصدر. بعض الناشرين يمنعون عرض صفحاتهم داخل المواقع الأخرى. إذا لم يظهر الخبر كاملاً، افتح المصدر الأصلي.','Excerpt from the source feed. Some publishers block embedding. If the full story does not load, open the original source.');
const requested=new URLSearchParams(location.search).get('id');
const matches=n=>n.article_id===requested||n.url===requested;
const safe=n=>n&&typeof n.title==='string'&&/^https:\/\/(www\.)?(aitnews\.com|tech-wd\.com|techcrunch\.com|theverge\.com)\//.test(n.url);
async function load(){
 let n=null;
 try{n=(await loadContent('news.json')).find(matches)}catch{}
 if(!n)n=read('news',[]).find(matches)||read('saved',[]).find(matches);
 if(!safe(n)){$('#status').textContent=t('هذا الخبر غير متاح في الأرشيف الحالي.','This story is unavailable in the current archive.');return}
 $('#status').hidden=true;$('#story').hidden=false;$('#source').textContent=n.source;$('#title').textContent=n.title;document.title=n.title+' | '+t('تقنية في دقيقة','Tech in a Minute');$('#date').textContent=new Date(n.ts*1000).toLocaleString(en?'en-GB':'ar-QA');
 $('#summary').textContent=n.summary||t('لا يتوفر مقتطف من هذا المصدر حاليًا. يمكنك فتح النص الأصلي أدناه.','No excerpt is currently available from this source. Open the original below.');
 $('#original').href=n.url;
 $('#embed').onclick=()=>{if($('#framehost').children.length)return;let f=document.createElement('iframe');f.title=t('صفحة المصدر الأصلي','Original publisher page');f.referrerPolicy='no-referrer';f.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups');f.src=n.url;$('#framehost').append(f);f.scrollIntoView({behavior:'smooth'})};
 $('#share').onclick=async()=>{try{await navigator.share({title:n.title,url:location.href})}catch(e){if(e.name!=='AbortError')try{await navigator.clipboard.writeText(location.href);$('#share').textContent=t('تم النسخ','Copied')}catch{prompt(t('انسخ الرابط','Copy link'),location.href)}}};
 // Editorial texts are original site-authored content maintained in the repository.
 try{let entries=await loadContent('editorial.json');{let item=entries[n.article_id];if(item&&Array.isArray(item.paragraphs)){for(let text of item.paragraphs){if(typeof text==='string'){let p=document.createElement('p');p.textContent=text;$('#editorial').append(p)}}}}}catch{}
}
load();
