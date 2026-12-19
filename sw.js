const version='minute-v7-20261219';
const assets=['/','/index.html','/article.html','/app.js?v=7','/article.js?v=7','/style.css?v=7','/icons.js?v=7','/source-policy.js?v=7','/ads.js?v=7','/community.js?v=7','/auth.js?v=7','/auth-config.js?v=4','/sources.json','/videos.json','/news.json','/news-status.json','/editorial.json','/logo.png','/icon.svg','/app.webmanifest','/privacy.html','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(version);await Promise.allSettled(assets.map(a=>cache.add(a)));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(let key of await caches.keys())if(key.startsWith('minute-')&&key!==version)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.searchParams.has('code')||u.searchParams.has('error')||u.searchParams.has('access_token')||u.pathname==='/ads.json')return;
 let key=u.pathname+u.search;let asset=assets.includes(key)||assets.includes(u.pathname)||/^\/archive\/\d{4}-\d{2}\.json$/.test(u.pathname)||u.pathname==='/archive-index.json';if(!asset)return;
 const cacheKey=e.request.mode==='navigate'?(u.pathname==='/'?'/':'/'+u.pathname.split('/').pop()):key;
 e.respondWith((async()=>{let c=await caches.open(version);try{let res=await fetch(e.request);if(res.ok)await c.put(cacheKey,res.clone());return res}catch{return (await c.match(cacheKey))||(await c.match(u.pathname))||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain'}})}})());
});
