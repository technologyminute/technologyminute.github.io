const version='minute-v4-1';
const assets=['/','/index.html','/article.html','/app.js','/article.js','/style.css','/icons.js','/content.js','/source-policy.js','/sources.json','/videos.json','/news.json','/editorial.json','/logo.png','/icon.svg','/app.webmanifest','/auth.js','/auth-config.js','/privacy.html'];
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(assets)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('minute-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!assets.includes(u.pathname))return;
 // OAuth callback URLs must not be cached.
 if(u.searchParams.has('code')||u.searchParams.has('error'))return;
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(version)).put(u.pathname,r.clone());return r}).catch(()=>caches.match(u.pathname)));
};

