// Verify that one FORGE install is sufficient even when FUEL first opens offline.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=asset=>fs.readFileSync(path.resolve(__dirname,'..',asset));
const home=String(read('index.html')),version=home.match(/const VERSION="([^"]+)"/)[1];
const scope='https://example.test/forge/',current='forge-'+version,previous='forge-1.38.3';
const storage=new Map([[previous,new Map()],['fuel-v0.3.0',new Map()]]),events={};
const caches={
 has:async k=>storage.has(k),keys:async()=>[...storage.keys()],delete:async k=>storage.delete(k),
 async open(k){
  if(!storage.has(k))storage.set(k,new Map());
  const items=storage.get(k);
  return {put:async(q,r)=>items.set(q.url,r),match:async url=>items.get(url)?.clone()};
 }
};
let online=true,fault='',ready=false;
async function fetch(req){
 if(!online)throw Error('Network access while offline: '+req.url);
 assert(req.url.startsWith(scope));
 const asset=new URL(req.url).pathname.slice('/forge/'.length)||'index.html';
 if(asset===fault)return new Response(null,{status:503});
 if(asset==='fuel/nutrition.js'&&fault==='wrong version')return new Response('/* FORGE 0.0.0 */');
 return new Response(read(asset));
}
const self={registration:{scope},clients:{claim(){}},skipWaiting(){ready=true},addEventListener(n,f){events[n]=f}};
vm.runInNewContext(String(read('sw.js')),{self,caches,fetch,Request,Response,URL});
const run=event=>new Promise((resolve,reject)=>events[event]({waitUntil:p=>p.then(resolve,reject)}));
function get(asset,mode='same-origin'){
 let result;
 events.fetch({request:{method:'GET',url:new URL(asset,scope).href,mode},respondWith:p=>result=p});
 return result;
}
(async()=>{
 for(fault of ['fuel/index.html','fuel/fuel.css','fuel/recipes.js','fuel/nutrition.js','assets/ui/plate.webp','wrong version']){
  await assert.rejects(run('install'),/Asset unavailable|FUEL version mismatch/);
  assert(!ready&&!storage.has(current)&&storage.has(previous));
 }
 fault='';await run('install');assert(ready);await run('activate');
 assert(storage.has(previous)&&storage.has('fuel-v0.3.0'));
 online=false;
 const launch=home.match(/const fuelPath="([^"]+)"/)[1];
 assert.equal(launch,'./fuel/index.html');assert(!home.includes('"/FUEL/"'));
 const entry=launch+'?forge_asset='+version;
 assert.equal(await (await get('./index.html','navigate')).text(),home);
 const html=await (await get(entry,'navigate')).text();
 assert(html.includes('data-forge-release="'+version+'"'));
 assert.doesNotMatch(html,/serviceWorker|version\.json|rel="manifest"|updateButton|\/FUEL\//);
 const assets=[...html.matchAll(/(?:src|href)="([^"]+\.(?:css|js)\?[^"]+)"/g)].map(m=>m[1]);
 assert.equal(assets.length,3);
 for(const a of assets){
  const url=new URL(a,new URL(entry,scope));
  assert.equal(url.searchParams.get('forge_asset'),version);
  assert.equal(await (await get(url)).text(),String(read(url.pathname.slice('/forge/'.length))));
 }
 const cssURL=new URL('fuel/fuel.css',scope),css=await (await get(cssURL)).text();
 const resources=[...css.matchAll(/url\("([^"]+)"\)/g)].map(m=>new URL(m[1],cssURL));
 assert(resources.some(a=>a.pathname.endsWith('plate.webp')));
 assert(resources.some(a=>a.pathname.endsWith('.woff')));
 for(const url of resources){
  const bytes=await (await get(url)).arrayBuffer();
  assert.deepEqual(Buffer.from(bytes),read(url.pathname.slice('/forge/'.length)));
 }
 assert.equal(get('/FUEL/index.html','navigate'),undefined);
 console.log('PASS one FORGE update, six interrupted or mixed installs rejected, complete FUEL offline before first use and prior caches preserved');
})().catch(e=>{console.error(e);process.exitCode=1});
