const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const engine=fs.readFileSync(path.join(root,"engine.js"),"utf8");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const recover=html.slice(html.indexOf("function validCoachSchedule("),html.indexOf("function programmeReviewReady("));
const test=new Function("assert",engine+`
 const E=Forge,earlier={...E.defaults(),days:[1,2,3,5,6],splitPreference:"ppl"};
 const date="2026-12-07",history=[{id:"seated-chest-press",date,sets:[{weight:30,reps:10,done:true,warm:false}]}];
 const sessions=[{kind:"planned",date,gymId:"gym-2",doseAnchor:E.doseAnchor(earlier,date)}];
 let state={profile:E.defaults(),history,sessions,draft:null};
 const p=()=>state.profile,toast=()=>{},saveTrainingSettings=changes=>{state={...state,...changes};return true};
 `+recover+`
 assert.deepEqual(rememberedCoachSchedule(),{days:earlier.days,splitPreference:"ppl"});
 restoreCoachSchedule();
 assert.deepEqual(coachPreferences(),{days:earlier.days,splitPreference:"ppl"});
 assert.equal(state.history,history);assert.equal(state.sessions,sessions);
 state.profile=profileWithCoachSchedule({days:[1,2,4,5],splitPreference:"auto"});
 state=JSON.parse(JSON.stringify({...state,sessions:[]}));
 assert.deepEqual(rememberedCoachSchedule(),{days:earlier.days,splitPreference:"ppl"});
 state.draft={};restoreCoachSchedule();assert.equal(p().splitPreference,"auto");
 state.draft=null;restoreCoachSchedule();assert.equal(p().splitPreference,"ppl");
 assert.equal(validCoachSchedule({days:[1,1],splitPreference:"ppl"}),false);
 assert.equal(validCoachSchedule({days:[1],splitPreference:"missing"}),false);
 `);
test(assert);
console.log("PASS recover five scheduled days and PPL from legacy Coach records or saved preferences.");
