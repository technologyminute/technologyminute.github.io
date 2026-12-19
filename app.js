const $=s=>document.querySelector(s);
function get(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{toast(t('الحفظ غير متاح','Storage unavailable'))}}
let en=get('en',false),dark=get('dark',true),saved=get('saved',[]),tab=new URLSearchParams(location.search).get('section')==='videos'?'videos':'news',cat='all',news=get('news',[]),videos=[],notify=get('notify',false);
const t=(a,b)=>en?b:a;
let newsLanguage='all',newsSource='all',sourceCatalog=[],sourceStatus=null,newsLimit=24;
const sections={videos:['الفيديوهات','Videos'],news:['الأخبار','News'],ai:['أدوات الذكاء','AI tools'],prompts:['أوامر جاهزة','Prompts'],tips:['نصائح','Tips'],learn:['التعلّم','Learn'],saved:['المفضلة','Saved']};
const labels={all:['الكل','All'],phone:['الهاتف','Phone'],photo:['الصور','Photos'],security:['الأمان','Security'],apps:['التطبيقات','Apps'],tech:['تقنية','Tech'],ml:['ذكاء اصطناعي','AI']};
const legacyIcons={
phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 5h4m-3 14h2',
photo:'M3 5h18v14H3zM3 16l6-6 5 5 3-3 4 4M16 8h.1',
security:'M12 2l9 4v6q-1 7-9 10-8-3-9-10V6zM8 12l3 3 5-6',
apps:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'};
const data={
ai:[
['ChatGPT','https://chatgpt.com/','للكتابة وتحليل الملفات والبرمجة','Writing, file analysis and coding'],
['Gemini','https://gemini.google.com/','للبحث وفهم الصور','Research and image understanding'],
['Claude','https://claude.ai/','لقراءة المستندات وتحرير النصوص','Review documents and edit drafts'],
['Adobe Firefly','https://firefly.adobe.com/','لإنشاء الصور وتحريرها','Generate and edit images'],
['Runway','https://runwayml.com/','لإنشاء مقاطع الفيديو','Create video clips'],
['NotebookLM','https://notebooklm.google.com/','للدراسة من مصادرك','Study with your sources']],
learn:[
['Microsoft Learn','https://learn.microsoft.com/training/','مسارات مجانية في الحوسبة السحابية والذكاء الاصطناعي','Free cloud and AI training'],
['Cisco Skills for All','https://skillsforall.com/','دورات الشبكات والأمن السيبراني','Networking and cybersecurity courses'],
['freeCodeCamp','https://www.freecodecamp.org/learn/','تعلّم البرمجة وأنجز مشاريع لشهادات مجانية','Build projects for free programming certificates'],
['IBM SkillsBuild','https://skillsbuild.org/','مهارات رقمية وشارات تعليمية','Digital skills and learning badges']],
tips:[
['Android','','لإيقاف إشعارات تطبيق واحد، اضغط مطوّلًا على إشعاره، ثم اختر إعدادات الإشعارات وحدّد الفئات التي تريدها.','Hold a notification, open notification settings and choose the categories you want.'],
['iPhone','','لمراجعة المساحة، افتح الإعدادات ← عام ← مساحة تخزين iPhone. راجع أكبر التطبيقات قبل حذف أي ملف.','Open Settings → General → iPhone Storage. Review large apps before deleting files.'],
['Windows','','اضغط Windows + Shift + S وحدد الجزء المطلوب من الشاشة، ثم الصقه باستخدام Ctrl + V.','Press Windows + Shift + S, select an area and paste it with Ctrl + V.']],
prompts:[
['01','','اشرح لي [الموضوع] بمثال من الحياة اليومية، ثم اسألني ثلاثة أسئلة وانتظر إجابتي قبل التصحيح.','Explain [topic] with an everyday example. Ask three questions and wait for my answers before giving feedback.'],
['02','','حوّل [النص] إلى رسالة عمل موجزة. حافظ على الأرقام والأسماء واختم بطلب واضح.','Turn [text] into a short business email. Keep numbers and names intact and end with a clear request.'],
['03','','اكتب سيناريو فيديو مدته دقيقة عن [المشكلة]. ابدأ بسؤال واعرض ثلاث خطوات مع وصف اللقطة لكل خطوة.','Write a one-minute video script about [problem]. Start with a question and show three steps with a shot description for each.']]
};
const el=(tag,str,cls)=>{let n=document.createElement(tag);if(str)n.textContent=str;if(cls)n.className=cls;return n};
function btn(label,action,active){let b=el('button',label,active?'active':'');b.onclick=action;return b}
function link(str,url,cls){let a=el('a',str,cls);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function toast(msg){$('#toast').textContent=msg;$('#toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').hidden=true,2600)}
async function copy(s){try{await navigator.clipboard.writeText(s);toast(t('تم النسخ','Copied'))}catch{prompt(t('انسخ النص','Copy text'),s)}}
function catalog(){
 let list=videos.map(v=>({...v,title:t(v.ar,v.en),type:'videos',id:v.url}));
 for(const [type,entries] of Object.entries(data))entries.forEach(([title,url,a,b])=>list.push({title,url,desc:t(a,b),ar:a,en:b,type,id:type+title}));
 return list.concat(news.map(n=>({...n,type:'news',id:n.url,category:/الذكاء الاصطناعي|ذكاء اصطناعي|OpenAI|GPT|Gemini|Claude|\bAI\b|Anthropic/i.test(n.title)?'ml':'tech'})))
}
function readerLink(v){return 'article.html?id='+encodeURIComponent(v.article_id||v.url)}
function card(v){
 let node=el('article');
 if(v.type==='videos'){
 let a=link('',v.url,'cover');a.setAttribute('aria-label',v.title);a.style.setProperty('--h',({phone:216,security:170,photo:270,apps:193})[v.category]);
 a.append(makeIcon(v.category));node.append(a)
 }
 let tag=iconText(el('span','','tag'),v.type,v.source||t(...(labels[v.category]||sections[v.type])));
 let h=el('h3');h.dir='auto';h.append(v.url?link(v.title,v.type==='news'?readerLink(v):v.url):v.title);
 node.append(tag,h);
 if(v.type==='news'){const summary=el('p',v.summary||t('اقرأ تفاصيل الخبر ومصدره.','Read article details and source.'));summary.dir='auto';node.append(summary)}else if(v.desc)node.append(el('p',v.desc));
 if(v.ts)node.append(el('time',new Date(v.ts*1000).toLocaleString(en?'en-GB':'ar-QA',{dateStyle:'medium',timeStyle:'short'})));
 let row=el('div','','row'),has=saved.some(s=>s.id===v.id);
 row.append(btn(has?t('★ محفوظ','★ Saved'):t('☆ حفظ','☆ Save'),()=>{saved=has?saved.filter(s=>s.id!==v.id):[v,...saved];put('saved',saved);render()}));
 if(v.url)row.append(link(v.type==='news'?t('اقرأ الخبر ←','Read story →'):v.type==='videos'?t('شاهد الفيديو','Watch'):t('فتح','Open'),v.type==='news'?readerLink(v):v.url,'read'));
 if(v.type==='prompts')row.append(btn(t('نسخ','Copy'),()=>copy(v.desc)));
 node.append(row);return node
}
function select(key){tab=key;cat='all';newsLimit=24;$('#q').value='';render()}
function render(){
 document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';document.documentElement.classList.toggle('light',!dark);
 document.querySelectorAll('[data-en]').forEach(n=>{n.dataset.ar??=n.textContent;n.textContent=t(n.dataset.ar,n.dataset.en)});
 $('#lang').textContent=t('EN','عربي');iconText($('#theme'),dark?'sun':'moon','');$('#q').placeholder=t('ابحث في كل الأقسام…','Search all sections…');
 let q=$('#q').value.trim().toLowerCase(),all=catalog();
 $('nav').replaceChildren(...Object.entries(sections).map(([k,n])=>iconText(btn('',()=>select(k),!q&&tab===k),k,t(...n))));
 $('h2').textContent=q?t('نتائج البحث','Results'):t(...sections[tab]);
 let cats=q?[]:tab==='videos'?['all','phone','photo','security','apps']:tab==='news'?['all','tech','ml']:[];
 $('#filters').replaceChildren(...cats.map(k=>btn(t(...labels[k]),()=>{cat=k;newsLimit=24;render()},cat===k)));
 let arr=q?all.filter(v=>[v.title,v.ar,v.en,v.source,v.summary,...(labels[v.category]||[]),...sections[v.type]].join(' ').toLowerCase().includes(q)):tab==='saved'?saved.map(v=>all.find(x=>x.id===v.id)||v):all.filter(v=>v.type===tab&&(cat==='all'||v.category===cat));
 const filterPanel=$('#news-options');
 filterPanel.hidden=!!q||tab!=='news';
 if(!filterPanel.hidden){
   $('#news-language').replaceChildren(...[['all',t('جميع اللغات','All languages')],['ar',t('العربية','Arabic')],['en',t('English','English')]].map(([v,label])=>new Option(label,v)));
   $('#news-language').value=newsLanguage;
   const available=[...new Set(news.map(n=>n.source))];
   $('#news-source').replaceChildren(new Option(t('جميع المصادر','All sources'),'all'),...available.map(d=>{let s=sourceCatalog.find(x=>x.domain===d);return new Option(s?t(s.name_ar,s.name_en):d,d)}));
   $('#news-source').value=newsSource;
   arr=arr.filter(n=>(newsLanguage==='all'||(n.lang||(/[\u0600-\u06ff]/.test(n.title)?'ar':'en'))===newsLanguage)&&(newsSource==='all'||n.source===newsSource));
   let time=sourceStatus?.updated_at?new Date(sourceStatus.updated_at*1000).toLocaleString(en?'en-GB':'ar-QA'):'';
   $('#news-metrics').textContent=t('عدد الأخبار','Stories')+' '+arr.length+' · '+t('المصادر المتاحة','Available sources')+' '+available.length+(time?' · '+t('آخر تحديث ','Updated ')+time:'');
 }
 $('#alerts').hidden=!!q||tab!=='news';iconText($('#alerts'),'bell',notify?t('إيقاف التنبيهات','Mute alerts'):t('التنبيهات','Alerts'));
 $('#status').textContent=arr.length?'':!q&&tab==='saved'?t('اضغط على ☆ حفظ لإضافة محتوى هنا.','Use ☆ Save to collect items here.'):t('لا توجد نتائج','No results');
 if(!q&&tab==='news'&&!news.length){
 $('#status').textContent=t('العناوين غير متاحة حاليًا. تصفّح المصادر مباشرةً ','Headlines unavailable. Visit sources directly ');
 for(let d of ['aitnews.com','techcrunch.com'])$('#status').append(link(d+' ↗ ','https://'+d))
 }
 const page=!q&&tab==='news'?arr.slice(0,newsLimit):arr;
 $('#grid').replaceChildren(...page.map(card));
 $('#more').hidden=page.length===arr.length;
}
async function refresh(){
 try{
 let items=(await loadContent('news.json')).filter(x=>safeNewsUrl(x.url));
 if(!items.length)return;
 if(notify&&news.length&&items[0].ts>news[0].ts){
 toast(items[0].title);
 if('Notification'in window&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(reg=>reg.showNotification(items[0].source,{body:items[0].title,icon:'logo.png'}))
 }
 news=items;put('news',news);render()
 }catch{if(!news.length)try{news=await (await fetch('news.json')).json();render()}catch{}}
}
$('#alerts').onclick=async()=>{notify=!notify;put('notify',notify);render();if(notify&&'Notification'in window&&Notification.permission==='default')await Notification.requestPermission()};
$('#news-language').onchange=()=>{newsLanguage=$('#news-language').value;newsLimit=24;render()};
$('#news-source').onchange=()=>{newsSource=$('#news-source').value;newsLimit=24;render()};
$('#more').onclick=()=>{newsLimit+=24;render()};
Promise.allSettled([loadContent('sources.json').then(v=>sourceCatalog=v),loadContent('news-status.json').then(v=>sourceStatus=v)]).then(render);
$('#q').oninput=render;
$('#lang').onclick=()=>{en=!en;put('en',en);render()};
$('#theme').onclick=()=>{dark=!dark;put('dark',dark);render()};
$('#share').onclick=async()=>{try{await navigator.share({title:document.title,url:location.href})}catch(e){if(e.name!=='AbortError')copy(location.href)}};
$('#privacy').onclick=()=>{$('#info p').textContent=t('تقنية في دقيقة موقع تعليمي. تُحفظ المفضلة والتفضيلات وآخر الأخبار في متصفحك. تُعرض مقتطفات الأخبار مع ذكر المصدر. قد تُحمّل نافذة القراءة المصدر الخارجي عند طلبك. عند تفعيل الدخول، يعالج مزود المصادقة بيانات حسابك الأساسية. المفضلة محلية والتنبيهات أثناء فتح الموقع.','Tech in a Minute is an educational site. Preferences, saved items and headlines stay in this browser. News excerpts credit their sources. The reader can load the external source when requested. Once enabled, the authentication provider processes your basic profile. Saved items stay local and alerts work while the site is open.');$('#info').showModal()};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();$('#install').hidden=false;$('#install').onclick=()=>{e.prompt();$('#install').hidden=true}});
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');
iconText($('#share'),'share','');iconText($('#searchIcon'),'search','');$('#latest').onclick=$('#quicknews').onclick=()=>{select('news');$('.layout').scrollIntoView({behavior:'smooth'})};
render();
loadContent('videos.json').then(v=>{videos=v;render()}).catch(()=>$('#status').textContent=t('تعذر تحميل الفيديوهات','Could not load videos'));
refresh();setInterval(refresh,1800000);


