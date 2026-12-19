const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'application/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
let cut=false;
const server=http.createServer((req,res)=>{if(cut){req.socket.destroy();return}let p=new URL(req.url,'http://localhost').pathname;if(p==='/')p='/index.html';let file=path.join(root,p);if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',mime[path.extname(file)]||'text/plain');res.end(fs.readFileSync(file));});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844}});
 let rawHits=0;
 const entries=JSON.parse(fs.readFileSync(path.join(root,'news.json')));const editorial=JSON.parse(fs.readFileSync(path.join(root,'editorial.json')));const entry=entries.find(n=>!editorial[n.article_id]&&n.article_id);assert.ok(entry);const link='article.html?id='+entry.article_id;
 const rawFixture=entries.map(n=>n.article_id===entry.article_id?{...n,title:'Offline raw-only fixture '+n.title}:n);
 await context.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.origin===origin)return route.continue();
   if(cut)return route.abort();
   if(url.hostname==='raw.githubusercontent.com'){rawHits++;let name=url.pathname.split('/main/')[1];if(name&&!name.includes('..')&&fs.existsSync(path.join(root,name)))return route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:name==='news.json'?JSON.stringify(rawFixture):fs.readFileSync(path.join(root,name),'utf8')});}
   return route.abort();
 });
 const page=await context.newPage();
 // Stub the optional translation API to verify UX; no third-party model is used.
 await page.addInitScript(()=>{Object.defineProperty(window,'Translator',{value:{availability:async()=>'available',create:async()=>({translate:async s=>'Translated: '+s,destroy(){}})},configurable:true})});
 await page.goto(origin+'/');
 await page.waitForSelector('#hero h1 a');await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.ok(rawHits>0);
 await page.goto(origin+'/'+link);
 await page.waitForFunction(()=>document.querySelector('#title').textContent.length>5);
 const title=await page.locator('#title').innerText();assert.match(title,/^Offline raw-only fixture /);
 const translate=page.locator('#machine-translation');
 await translate.waitFor({state:'visible'});{await translate.click();await page.waitForFunction(()=>document.querySelector('#title').textContent.startsWith('Translated:'));await translate.click();assert.equal(await page.locator('#title').innerText(),title);}
 const login=await page.locator('#comment-login-link').getAttribute('href');assert.match(login,/^index\.html\?signin=1&article=[a-f0-9]{20}$/);
 await page.goto(origin+'/'+login);await page.waitForSelector('#login[open]');
 await page.locator('#login .close').click();
 // Offline reload and direct article visit rely on cached raw JSON and service-worker shell.
 cut=true;await context.setOffline(true);
 await page.goto(origin+'/');await page.waitForSelector('#hero h1 a');
 assert.match(await page.locator('#update').innerText(),/دون اتصال|نسخة محفوظة/);
 await page.goto(origin+'/'+link);await page.waitForFunction(()=>document.querySelector('#title').textContent.length>5);
 assert.equal(await page.locator('#title').innerText(),title);
 // mobile viewport: no horizontal document overflow.
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
 assert.equal(await page.locator('#article-ad').isVisible(),false);
 console.log('PASS: mobile online navigation, service worker, real offline reload and article, auth modal route, optional translation UI (mock), no offline ad.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
