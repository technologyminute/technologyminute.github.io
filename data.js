/* Cached public content only; never cache member data or adverts. */
(() => {
  const cacheName = 'minute-data-v1';
  const cachedPaths = new Set();
  const paths = /^(news\.json|news-status\.json|videos\.json|sources\.json|editorial\.json|archive-index\.json|archive\/\d{4}-\d{2}\.json)$/;
  const raw = 'https://raw.githubusercontent.com/technologyminute/technologyminute.github.io/main/';
  const valid = (path, value) => ['news.json','videos.json','sources.json'].includes(path) || path.startsWith('archive/') ? Array.isArray(value) : !!value && typeof value === 'object' && !Array.isArray(value);
  async function load(path) {
    if (!paths.test(path)) throw Error('Invalid public data path');
    const key = new URL(path, location.href).href;
    let cache;
    try { cache = await caches.open(cacheName); } catch {}
    async function saved() {
      try { const res = await cache?.match(key); if (res) { const value = await res.json(); if (valid(path,value)) return value; } } catch {}
      return undefined;
    }
    async function network(url) {
      const res = await fetch(url, {cache:'no-store',signal:AbortSignal.timeout(3500)});
      if (!res.ok) throw Error('Content unavailable');
      const value = await res.json();
      if (!valid(path,value)) throw Error('Invalid content');
      try { await cache?.put(key, new Response(JSON.stringify(value), {headers:{'Content-Type':'application/json'}})); } catch {}
      return value;
    }
    if (navigator.onLine !== false) {
      try { const value=await network(raw + path); cachedPaths.delete(path); return value; } catch {}
    }
    const previous = await saved();
    if (previous !== undefined) { cachedPaths.add(path); return previous; }
    try { const value=await network(key); cachedPaths.delete(path); return value; } catch {}
    throw Error('Public content unavailable');
  }
  window.minuteData = { load, isCached:path=>cachedPaths.has(path) };
})();
