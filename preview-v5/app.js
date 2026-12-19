const $=s=>document.querySelector(s);
const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('preview-v5-'+key))??fallback}catch{return fallback}};
const put=(key,val)=>{try{localStorage.setItem('preview-v5-'+key,JSON.stringify(val))}catch{}};
let en=get('en',false),dark=get('dark',false),bookmarks=get('saved',[]),tab='home',category='all',language='all',source='all',limit=12,news=[],videos=[],sources=[],health={};
const t=(a,b)=>en?b:a;
const tabs={home:['الرئيسية','Home','globe'],news:['الأخبار','News','news'],videos:['فيديوهات','Videos','videos'],learn:['تعلّم وشروحات','Learn','learn'],saved:['المحفوظات','Saved','saved']};
const categories={all:['الكل','All','news'],ml:['ذكاء اصطناعي','AI','ai'],security:['أمن سيبراني','Cybersecurity','security'],devices:['أجهزة وتطبيقات','Devices & apps','phone'],dev:['برمجة وشركات','Development','apps'],tech:['تقنية عامة','Technology','globe']};
const el=(tag,txt='',cls='')=>{let n=document.createElement(tag);n.textContent=txt;if(cls)n.className=cls;return n};
function action(label,icon,fn,cls=''){let b=el('button','',cls);iconText(b,icon,label);b.onclick=fn;return b}
function a(label,href,cls=''){let n=el('a',label,cls);n.href=href;n.target='_blank';n.rel='noopener noreferrer';return n}
function storyCat(n){let s=(n.title+' '+(n.summary||'')).toLowerCase();if(/cyber|security|ransomware|malware|phishing|vulnerab|سيبراني|أمن|اختراق|تصيد/.test(s))return 'security';if(/\bai\b|openai|gemini|claude|gpt|llm|ذكاء اصطناعي|الذكاء الاصطناعي/.test(s))return 'ml';if(/phone|iphone|android|laptop|windows|camera|apple|هاتف|جوال|تطبيق|أندرويد|ويندوز|جوجل/.test(s))return 'devices';if(/developer|coding|cloud|microsoft|programming|برمجة|مطوّر|سحاب|مايكروسوفت/.test(s))return 'dev';return 'tech'}
const details=n=>'../article.html?id='+encodeURIComponent(n.article_id||n.url);
function when(ts){return new Date(ts*1000).toLocaleString(en?'en-GB':'ar-QA',{dateStyle:'medium',timeStyle:'short'})}
function sourceName(n){let m=sources.find(x=>x.domain===n.source);return m?t(m.name_ar,m.name_en):n.source}
function meta(n){let row=el('div','','meta');row.append(el('span',sourceName(n),'source'),el('span','·'),el('time',when(n.ts)));return row}
function save(n){let has=bookmarks.some(v=>v.id===n.id);return action(has?t('محفوظ','Saved'):t('حفظ','Save'),'saved',()=>{bookmarks=has?bookmarks.filter(v=>v.id!==n.id):[n,...bookmarks];put('saved',bookmarks);render()},'save'+(has?' active':''))}
function newsCard(n){let c=el('article','','story'),head=el('div','','head'),ico=el('div','','story-icon');ico.append(makeIcon(categories[n.category][2]));head.append(ico,meta(n));let h=el('h3');h.dir='auto';h.append(a(n.title,details(n)));let p=el('p',n.summary||t('اقرأ الخبر من مصدره.','Read the source story.'));p.dir='auto';let r=el('div','','article-actions');r.append(a(t('اقرأ الخبر ←','Read story →'),details(n),'read'),save(n));c.append(head,h,p,r);return c}
function leadCard(n){let box=el('div'),visual=el('div','','lead-visual'),label=el('div'),icon=el('div','','visual-icon');label.append(el('span',t('القصة الرئيسية','Featured story')),el('strong',t(...categories[n.category].slice(0,2))));icon.append(makeIcon(categories[n.category][2]));visual.append(label,icon);let copy=el('div','','lead-copy'),h=el('h2');h.dir='auto';h.append(a(n.title,details(n)));let p=el('p',n.summary||'');p.dir='auto';let row=el('div','','article-actions');row.append(a(t('اقرأ التفاصيل ←','Read details →'),details(n),'read'),save(n));copy.append(meta(n),h,p,row);box.append(visual,copy);return box}
function briefRow(n){let row=el('div','','brief-row'),ico=el('div','','brief-icon'),body=el('div');ico.append(makeIcon(categories[n.category][2]));let title=a(n.title,details(n));title.dir='auto';body.append(title,meta(n));row.append(ico,body);return row}
const guides=[
{id:'guide-sec',ar:'احمِ حساباتك بخطوتين',en:'Secure your accounts with two steps',descAr:'شرح مبادئ المصادقة الثنائية وكيفية الاحتفاظ برموز الاسترداد بأمان.',descEn:'Learn two-factor authentication and safe recovery-code storage.',url:'https://www.cisa.gov/sites/default/files/2024-09/Secure-Our-World-MFA-Tip-Sheet.pdf',category:'security'},
{id:'guide-code',ar:'ابدأ البرمجة',en:'Start coding',descAr:'مسارات وتمارين مجانية لتعلم البرمجة وبناء مشاريع.',descEn:'Free learning tracks and practice projects.',url:'https://www.freecodecamp.org/learn/',category:'apps'},
{id:'guide-network',ar:'أساسيات الشبكات',en:'Networking fundamentals',descAr:'ابدأ من عناوين IP والموجهات والشبكات.',descEn:'Learn about IP addresses, routers and networks.',url:'https://skillsforall.com/',category:'phone'},
{id:'guide-cloud',ar:'الحوسبة السحابية',en:'Cloud computing',descAr:'استكشف مسارات التعلم والخدمات السحابية.',descEn:'Explore cloud learning paths and services.',url:'https://learn.microsoft.com/training/',category:'apps'}
].map(v=>({...v,type:'learn'}));
function otherCard(v){let c=el('article','','story'),h=el('h3');if(v.type==='videos'){let visual=a('',v.url,'video-block');visual.setAttribute('aria-label',t(v.ar,v.en));visual.append(makeIcon(v.category));c.append(visual)}else{let ico=el('div','','story-icon');ico.append(makeIcon(v.category));c.append(ico)}h.append(a(t(v.ar,v.en),v.url));c.append(h);if(v.descAr)c.append(el('p',t(v.descAr,v.descEn)));let row=el('div','','article-actions');row.append(a(v.type==='videos'?t('شاهد الفيديو','Watch'):t('ابدأ التعلّم','Start learning'),v.url,'read'),save(v));c.append(row);return c}
function select(key){tab=key;category='all';limit=12;$('#q').value='';render();window.scrollTo({top:0,behavior:'smooth'})}
function render(){
 document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';document.documentElement.classList.toggle('dark',dark);
 document.querySelectorAll('[data-en]').forEach(n=>{n.dataset.ar??=n.textContent;n.textContent=t(n.dataset.ar,n.dataset.en)});
 $('#lang').textContent=t('EN','عربي');iconText($('#theme'),dark?'sun':'moon','');iconText($('#saved'),'saved','');iconText($('#account'),'user','');$('#saved').classList.toggle('active',tab==='saved');
 $('#q').placeholder=t('ابحث في الأخبار والفيديوهات…','Search news and videos…');
 $('#date').textContent=new Date().toLocaleDateString(en?'en-GB':'ar-QA',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
 document.querySelectorAll('[data-tab]').forEach(b=>{let k=b.dataset.tab;iconText(b,tabs[k][2],t(...tabs[k].slice(0,2)));b.classList.toggle('active',tab===k);b.onclick=()=>select(k)});
 const query=$('#q').value.trim().toLowerCase(),showNews=!query&&['home','news'].includes(tab);
 $('#category-bar').hidden=!showNews;
 $('#category-bar').replaceChildren(...Object.entries(categories).map(([k,v])=>action(t(...v.slice(0,2)),v[2],()=>{category=k;limit=12;render()},category===k?'active':'')));
 $('#news-filters').hidden=!showNews;
 $('#language-filter').replaceChildren(new Option(t('جميع اللغات','All languages'),'all'),new Option('العربية','ar'),new Option('English','en'));$('#language-filter').value=language;
 $('#source-filter').replaceChildren(new Option(t('جميع المصادر','All sources'),'all'),...sources.map(s=>new Option(t(s.name_ar,s.name_en),s.domain)));$('#source-filter').value=source;
 const choose=n=>(category==='all'||n.category===category)&&(language==='all'||n.lang===language)&&(source==='all'||n.source===source);
 const visible=news.filter(choose),home=tab==='home'&&!query&&category==='all'&&language==='all'&&source==='all';
 $('#home-view').hidden=!home;
 if(home){const picked=(!en?news.find(n=>n.lang==='ar'):news.find(n=>n.lang==='en'))||news[0];$('#lead').replaceChildren(...(picked?[leadCard(picked)]:[el('p',t('جارٍ تحميل الأخبار…','Loading news…'),'lead-copy')]));$('#brief-list').replaceChildren(...news.filter(n=>n.id!==picked?.id).slice(0,4).map(briefRow));$('#live').textContent=health.updated_at?t('آخر تحديث ','Updated ')+when(health.updated_at):t('تُحدّث الأخبار تلقائيًا','Automatic news updates')}
 let list=tab==='videos'?videos:tab==='learn'?guides:tab==='saved'?bookmarks:visible;
 if(query)list=[...news,...videos,...guides].filter(n=>[n.title,n.summary,n.ar,n.en,n.descAr,n.descEn,n.source].join(' ').toLowerCase().includes(query));
 $('#list-title').textContent=query?t('نتائج البحث','Search results'):showNews?t('أحدث الأخبار','Latest news'):t(...tabs[tab].slice(0,2));
 $('#result-count').textContent=list.length?t('المحتوى المتاح: ','Items: ')+list.length:tab==='saved'?t('احفظ خبرًا أو فيديو للرجوع إليه.','Save a story or video to revisit it.'):t('لا توجد نتائج حاليًا.','No results currently.');
 $('#cards').replaceChildren(...list.slice(0,limit).map(n=>n.type==='news'?newsCard(n):otherCard(n)));$('#more').hidden=list.length<=limit;
}
async function load(path){for(const base of ['../','https://raw.githubusercontent.com/technologyminute/technologyminute.github.io/main/'])try{let r=await fetch(base+path,{cache:'no-store',signal:AbortSignal.timeout(6000)});if(r.ok)return await r.json()}catch{}throw Error(path)}
$('#lang').onclick=()=>{en=!en;put('en',en);render()};$('#theme').onclick=()=>{dark=!dark;put('dark',dark);render()};$('#saved').onclick=()=>select('saved');$('#account').onclick=()=>$('#account-dialog').showModal();
$('#q').oninput=()=>{limit=12;render()};$('#all-news').onclick=()=>select('news');$('#more').onclick=()=>{limit+=12;render()};$('#language-filter').onchange=e=>{language=e.target.value;limit=12;render()};$('#source-filter').onchange=e=>{source=e.target.value;limit=12;render()};iconText($('#search-icon'),'search','');
render();
Promise.allSettled([load('news.json').then(rows=>news=rows.filter(x=>safeNewsUrl(x.url)&&typeof x.title==='string').map(n=>({...n,id:n.url,type:'news',category:storyCat(n)}))),load('videos.json').then(rows=>videos=rows.filter(x=>/^https:\/\/facebook\.com\/reel\/\d+\/$/.test(x.url)).map(v=>({...v,id:v.url,type:'videos'}))),load('sources.json').then(s=>sources=s),load('news-status.json').then(s=>health=s)]).then(render);
