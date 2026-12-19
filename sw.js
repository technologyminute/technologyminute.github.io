const version='minute-v2-1';
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','app.js','style.css','videos.json','logo.png','icon.svg','app.webmanifest'])));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('minute-')&&k!==version).map(k=>caches.delete(k)))));
self.onfetch=e=>{
 const u=new URL(e.request.url);
 if(u.origin!==location.origin||!['/','/index.html','/app.js','/style.css','/videos.json','/logo.png','/icon.svg','/app.webmanifest'].includes(u.pathname))return;
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(version)).put(e.request,r.clone());return r}).catch(()=>caches.match(e.request)));
};
