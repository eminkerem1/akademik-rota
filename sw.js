// Yalnız uygulama kabuğu saklanır. Kayıtlar ve Supabase istekleri buradan geçmez.
const key='rota-shell-e93ca40c30',files=["./","app.js","supabase.js","rota.webmanifest","icon.png","small.png","apple-touch-icon.png","favicon.ico","brand.svg"];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(key);await c.addAll(files.map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting()})()));
// Aynı adreste GYMOPS da var: yalnız kendi eski önbelleklerimiz silinir.
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('rota-shell-')&&k!==key)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  try{const r=await fetch(e.request);if(r.ok){const copy=r.clone();e.waitUntil(caches.open(key).then(c=>c.put(u.origin+u.pathname,copy)))}return r}
  catch(err){const hit=await caches.match(u.origin+u.pathname)||e.request.mode==='navigate'&&await caches.match(self.registration.scope);if(hit)return hit;throw err}
 })())
});
