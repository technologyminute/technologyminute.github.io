const version='minute-v81-20261219';
const dataCache='minute-data-v1';
const assets=['/','/index.html','/article.html','/app.js?v=8.1','/article.js?v=8','/style.css?v=8','/icons.js?v=7','/source-policy.js?v=7','/ads.js?v=8','/data.js?v=8.1','/community.js?v=7','/auth.js?v=8','/auth-config.js?v=4','/logo.png','/icon.svg','/app.webmanifest','/privacy.html','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(version);await Promise.all(assets.map(a=>cache.add(a)));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('minute-')&&key!==version&&key!==dataCache)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.searchParams.has('code')||u.searchParams.has('error')||u.searchParams.has('access_token')||u.pathname==='/ads.json')return;
 const key=u.pathname+u.search;
 const cacheKey=e.request.mode==='navigate'?u.pathname:key;
 if(!assets.includes(cacheKey))return;
 e.respondWith((async()=>{
  const c=await caches.open(version);
  try{const res=await fetch(e.request,{signal:AbortSignal.timeout(3500)});if(res.ok){await c.put(cacheKey,res.clone());return res}const cached=await c.match(cacheKey);return cached||res}
  catch{return (await c.match(cacheKey))||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain'}})}
 })());
});
