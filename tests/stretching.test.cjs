const fs=require('fs'),assert=require('node:assert/strict');
const S=new Function(fs.readFileSync(__dirname+'/../stretches.js','utf8')+';return ForgeStretch')();
const E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
assert.equal(S.items.length,138);assert.equal(S.groups.length,14);assert.equal(new Set(S.items.map(x=>x.id)).size,138);
for(const name of E.muscles)assert(S.groups.some(g=>g.name===name),'Missing '+name);
for(const g of S.groups)assert.equal(S.items.filter(x=>x.groups.includes(g.name)).length,10,'Expected ten options for '+g.name);
assert.equal(new Set(S.items.map(x=>x.name)).size,S.items.length);
for(const x of S.items){if(x.variationOf){const parent=S.items.find(y=>y.id===x.variationOf);assert(parent,'Missing variation parent '+x.id);assert.notEqual(x.id,parent.id);assert.notDeepEqual(x.steps,parent.steps,'Duplicate instructions '+x.id)}assert(['Hold','Mobility'].includes(x.kind));assert(x.groups.every(g=>S.groups.some(y=>y.name===g)));assert(x.steps.length>=3);assert(x.cue);assert(x.hold);assert(x.equipment);assert(S.sources[x.source]);assert(/^https:\/\//.test(S.sources[x.source].url));const svg=S.illustration(x.id);assert(svg.startsWith('<svg'));assert(svg.includes('role="img"'));assert(svg.includes('Position guide: '+x.name));assert(!/NaN|undefined|<image|https:|<script/.test(svg))}
assert.equal(S.illustration('missing'),'');
const sw=fs.readFileSync(__dirname+'/../sw.js','utf8');assert(sw.includes('"./stretches.js"'));assert(sw.includes('FORGE_STRETCH_VERSION'));
console.log('PASS 138 illustrated stretches, variations and mobility options; ten choices in each of 14 groups; all training muscles; offline shell inclusion');
