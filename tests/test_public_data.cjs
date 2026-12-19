const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('fs'),vm=require('vm');
const dataCode=fs.readFileSync('data.js','utf8');
const adsCode=fs.readFileSync('ads.js','utf8');
test('new raw public content is cached and available offline, paths allowlisted',async()=>{
 const store=new Map();let count=0;
 const context={window:{},navigator:{onLine:true},location:{href:'https://technologyminute.github.io/article.html?id=abc'},URL,Response,AbortSignal,
 caches:{open:async()=>({match:async key=>store.get(key)?.clone(),put:async(key,value)=>store.set(key,value.clone())})},
 fetch:async url=>{count++;assert.ok(url.endsWith('/news.json'));return new Response(JSON.stringify([{title:'fresh'}]))}};
 vm.runInNewContext(dataCode,context);
 const result=await context.window.minuteData.load('news.json');
 assert.equal(result[0].title,'fresh');
 context.navigator.onLine=false;
 assert.equal((await context.window.minuteData.load('news.json'))[0].title,'fresh');
 assert.equal(count,1);assert.equal(context.window.minuteData.isCached('news.json'),true);
 await assert.rejects(context.window.minuteData.load('auth-config.js'));
 await assert.rejects(context.window.minuteData.load('ads.json'));
});
test('advertisements render only valid enabled scheduled campaigns, safely labelled, never offline',async()=>{
 let today=new Date().toISOString().slice(0,10);
 const element=(tag='div')=>({tag,children:[],append(...entries){this.children.push(...entries)},replaceChildren(){this.children=[]}});
 const host=element(),ad={id:'test',enabled:true,placement:'home',url:'https://example.com',title:'<test>',sponsor:'test',start:today,end:today};
 const context={window:{},navigator:{onLine:true},Date,URL,AbortSignal,document:{createElement:element},
 fetch:async()=>new Response(JSON.stringify([ad,{...ad,enabled:false},{...ad,start:'9999-01-01'},{...ad,url:'javascript:alert(1)'},{...ad,placement:'article'}]))};
 vm.runInNewContext(adsCode,context);
 await context.window.minuteAds.load();
 context.window.minuteAds.render('home',host);
 assert.equal(host.hidden,false);assert.equal(host.children.length,1);
 const card=host.children[0];assert.equal(card.rel,'noopener noreferrer sponsored');assert.equal(card.children[1].textContent,'إعلان');
 context.navigator.onLine=false;context.window.minuteAds.render('home',host);
 assert.equal(host.hidden,true);assert.equal(host.children.length,0);
});
