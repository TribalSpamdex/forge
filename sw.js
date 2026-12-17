const VERSION="1.39.0",CACHE="forge-"+VERSION,ASSETS=["./","./index.html","./engine.js","./stretches.js","./manifest.webmanifest","./icon.svg","./forge.css","./assets/ui/BarlowCondensed_700Bold_Italic.woff","./assets/ui/Inter_400Regular.woff","./assets/ui/Inter_700Bold.woff","./assets/ui/other.webp","./assets/ui/push.webp",
 "./fuel/index.html","./fuel/fuel.css","./fuel/recipes.js","./fuel/nutrition.js","./assets/ui/plate.webp"];
// Publish a complete, matching shell before activating. Runtime requests never
// overwrite its individual files with a different release.
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const responses=await Promise.all(ASSETS.map(async a=>{
  const url=new URL(a,self.registration.scope),request=new Request(url,{cache:"reload"});
  // Store canonical keys, but fetch each meal-planner resource for this release.
  if(a.startsWith("./fuel/")||a==="./assets/ui/plate.webp")url.searchParams.set("forge_asset",VERSION);
  const response=await fetch(new Request(url,{cache:"reload"}));
  if(!response.ok)throw Error("Asset unavailable: "+a);
  if(a==="./"||a==="./index.html"){if(!(await response.clone().text()).includes('const VERSION="'+VERSION+'"'))throw Error("Document version mismatch")}
  if(a==="./engine.js"){if(!(await response.clone().text()).includes('const FORGE_ENGINE_VERSION="'+VERSION+'"'))throw Error("Engine version mismatch")}
  if(a==="./stretches.js"){if(!(await response.clone().text()).includes('const FORGE_STRETCH_VERSION="'+VERSION+'"'))throw Error("Stretch library version mismatch")}
  if(a==="./forge.css"&&!(await response.clone().text()).startsWith("/* FORGE "+VERSION+" */"))throw Error("Style version mismatch");
  if(a.startsWith("./fuel/")){
   const text=await response.clone().text();
   const matches=a==="./fuel/index.html"?text.includes('data-forge-release="'+VERSION+'"'):text.startsWith("/* FORGE "+VERSION+" */");
   if(!matches)throw Error("FUEL version mismatch: "+a);
  }
  // Finish every response body during install. Unread files can occupy all
  // download slots and prevent the rest of the shell from being fetched.
  if(a.startsWith("./assets/")||a==="./manifest.webmanifest"||a==="./icon.svg"){
   if(!(await response.clone().arrayBuffer()).byteLength)throw Error("Empty asset: "+a);
  }
  return [request,response];
 }));
 const existing=await caches.has(CACHE),cache=await caches.open(CACHE);
 try{await Promise.all(responses.map(([q,r])=>cache.put(q,r)))}
 catch(error){if(!existing)await caches.delete(CACHE);throw error}
 await self.skipWaiting();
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
 if(u.pathname.startsWith(new URL("assets/technique/",base).pathname)&&u.pathname.endsWith(".mp4")){
  e.respondWith(serveTechnique(e.request,canonical));return;
 }
 if(!known&&e.request.mode!=="navigate")return;
 e.respondWith((async()=>{
  const assetVersion=u.searchParams.get("forge_asset");
  if(known&&assetVersion&&assetVersion!==VERSION){
   const matching=/^\d+\.\d+\.\d+$/.test(assetVersion)&&await caches.match(canonical,{cacheName:"forge-"+assetVersion});
   return matching||fetch(e.request,{cache:"no-store"});
  }
  const cache=await caches.open(CACHE);
  const fallback=u.pathname.startsWith(new URL("fuel/",base).pathname)?"./fuel/index.html":"./index.html";
  const cached=await cache.match(canonical)||(e.request.mode==="navigate"?await cache.match(new URL(fallback,base).href):null);
  return cached||fetch(e.request,{cache:"no-store"});
 })());
});

async function serveTechnique(request,url){
 const cached=await caches.match(url,{cacheName:"forge-technique-v1"});
 if(!cached)return fetch(request);
 const range=request.headers.get("Range");
 if(!range)return cached;
 const body=await cached.arrayBuffer(),match=/^bytes=(\d*)-(\d*)$/.exec(range);
 if(!match||(!match[1]&&!match[2]))return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+body.byteLength}});
 const start=match[1]?Number(match[1]):Math.max(0,body.byteLength-Number(match[2]));
 const end=match[1]&&match[2]?Math.min(body.byteLength-1,Number(match[2])):body.byteLength-1;
 if(start>end||start>=body.byteLength)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+body.byteLength}});
 return new Response(body.slice(start,end+1),{status:206,headers:{"Content-Type":"video/mp4","Accept-Ranges":"bytes","Content-Length":String(end-start+1),"Content-Range":"bytes "+start+"-"+end+"/"+body.byteLength}});
}
