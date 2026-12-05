const VERSION="1.10.0",CACHE="forge-"+VERSION,ASSETS=["./","./index.html","./engine.js","./stretches.js","./manifest.webmanifest","./icon.svg"];
// Publish a complete, matching shell before activating. Runtime requests never
// overwrite its individual files with a different release.
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const responses=await Promise.all(ASSETS.map(async a=>{
  const request=new Request(new URL(a,self.registration.scope),{cache:"reload"}),response=await fetch(request);
  if(!response.ok)throw Error("Asset unavailable: "+a);
  if(a==="./"||a==="./index.html"){if(!(await response.clone().text()).includes('const VERSION="'+VERSION+'"'))throw Error("Document version mismatch")}
  if(a==="./engine.js"){if(!(await response.clone().text()).includes('const FORGE_ENGINE_VERSION="'+VERSION+'"'))throw Error("Engine version mismatch")}
  if(a==="./stretches.js"){if(!(await response.clone().text()).includes('const FORGE_STRETCH_VERSION="'+VERSION+'"'))throw Error("Stretch library version mismatch")}
  return [request,response];
 }));
 const cache=await caches.open(CACHE);await Promise.all(responses.map(([q,r])=>cache.put(q,r)));await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 const keys=(await caches.keys()).filter(k=>/^forge-\d+\.\d+\.\d+$/.test(k));
 const older=keys.filter(k=>k!==CACHE).sort((a,b)=>{const x=a.slice(6).split(".").map(Number),y=b.slice(6).split(".").map(Number);return y[0]-x[0]||y[1]-x[1]||y[2]-x[2]});
 await Promise.all(older.slice(1).map(k=>caches.delete(k)));await self.clients.claim();
})()));
// Retain the preceding shell for an older tab still using that worker. Storage
// limits can evict caches; local player records are never stored in this cache.
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url),base=new URL(self.registration.scope);
 if(e.request.method!=="GET"||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;
 const canonical=new URL(u.pathname,u.origin).href,known=ASSETS.some(a=>new URL(a,base).href===canonical);
 if(u.searchParams.has("forge_update")&&e.request.mode!=="navigate"){e.respondWith(fetch(e.request,{cache:"no-store"}));return}
 if(!known&&e.request.mode!=="navigate")return;
 e.respondWith((async()=>{
  const assetVersion=u.searchParams.get("forge_asset");
  if(known&&assetVersion&&assetVersion!==VERSION){
   const matching=/^\d+\.\d+\.\d+$/.test(assetVersion)&&await caches.match(canonical,{cacheName:"forge-"+assetVersion});
   return matching||fetch(e.request,{cache:"no-store"});
  }
  const cache=await caches.open(CACHE),cached=await cache.match(canonical)||(e.request.mode==="navigate"?await cache.match(new URL("./index.html",base).href):null);
  return cached||fetch(e.request,{cache:"no-store"});
 })());
});
