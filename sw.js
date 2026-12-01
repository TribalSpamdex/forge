const CACHE="forge-0.19.0", ASSETS=["./","./index.html","./engine.js","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(async a=>{const req=new Request(new URL(a,self.registration.scope),{cache:"reload"});const r=await fetch(req);if(!r.ok)throw Error("Asset unavailable: "+a);await c.put(req,r)}))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("forge-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url),base=new URL(self.registration.scope);
 if(e.request.method!=="GET"||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 const canonical=new URL(u.pathname,u.origin).href,known=ASSETS.some(a=>new URL(a,base).href===canonical),update=u.searchParams.has("forge_update");
 // An explicit update check must never silently return an old cached document.
 if(update&&e.request.mode!=="navigate"){e.respondWith(fetch(e.request,{cache:"no-store"}));return}
 if(!known&&e.request.mode!=="navigate")return;
 e.respondWith((async()=>{
  try{const r=await fetch(e.request,{cache:"no-store"});if(!r.ok)throw Error("Fetch failed");if(known){try{const c=await caches.open(CACHE);await c.put(canonical,r.clone());if(e.request.mode==="navigate")await c.put(new URL("./index.html",base).href,r.clone())}catch(err){}}return r}
  catch(err){const c=await caches.open(CACHE);return await c.match(canonical)||(e.request.mode==="navigate"?await c.match(new URL("./index.html",base).href):Response.error())||Response.error()}
 })());
});