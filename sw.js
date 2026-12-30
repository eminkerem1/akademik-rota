// Yalnız uygulama kabuğu saklanır. Kayıtlar ve Supabase istekleri buradan geçmez.
// Kabuk, ortak önbellek alanında değil kendi veritabanında durur; aynı adresteki başka uygulamalar onu silemez, bu da onlarınkine dokunmaz.
const version='b6058757f8',files=["./","app.js","supabase.js","rota.webmanifest","icon.png","mask.png","small.png","apple-touch-icon.png","favicon.ico","brand.svg","figtree.woff2","figtree-ext.woff2","fraunces.woff2","fraunces-ext.woff2","yazi-tipi-lisansi.txt"];
let opened;
const db=()=>opened||=new Promise((ok,no)=>{const r=indexedDB.open('rota-kabuk',1);r.onupgradeneeded=()=>r.result.createObjectStore('dosya');r.onerror=()=>{opened=null;no(r.error)};r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();opened=null};ok(r.result)}});
const run=async(mode,f)=>{const t=(await db()).transaction('dosya',mode);return new Promise((ok,no)=>{const r=f(t.objectStore('dosya'));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)})};
const pack=async r=>({type:r.headers.get('content-type')||'application/octet-stream',body:await r.arrayBuffer(),version});
const path=u=>{const x=new URL(u,self.registration.scope);return x.origin+x.pathname};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const all=await Promise.all(files.map(async f=>{const r=await fetch(new Request(f,{cache:'reload'}));if(!r.ok)throw Error(f);return [path(f),await pack(r)]}));
 await run('readwrite',s=>{for(const [k,v] of all)s.put(v,k)});await self.skipWaiting()
})()));
// İlk sürümün ortak alandaki kendi önbelleği kaldırılır; başka uygulamanınkine dokunulmaz.
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('rota-shell-'))await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const k=path(e.request.url);
  try{const r=await fetch(e.request);if(r.ok){const copy=r.clone();e.waitUntil(pack(copy).then(v=>run('readwrite',s=>s.put(v,k))).catch(()=>{}))}return r}
  catch(err){
   const hit=await run('readonly',s=>s.get(k))||e.request.mode==='navigate'&&await run('readonly',s=>s.get(self.registration.scope));
   if(hit)return new Response(hit.body,{headers:{'content-type':hit.type}});throw err
  }
 })())
});
