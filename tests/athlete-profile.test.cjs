// Run: node tests/athlete-profile.test.cjs
const fs=require("node:fs"),path=require("node:path");
const E=new Function(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8")+"\nreturn Forge;")();
function runProfileTests(E){
 const tests=[];function check(name,v){if(!v)throw Error(name);tests.push(name)}
 const date="2026-12-01",p=E.defaults(),id=E.library.find(x=>x.muscle==="Chest").id;
 const day=n=>new Date(Date.parse(date)-n*86400000).toISOString().slice(0,10);
 const record=(n,reps=12,extra={},set={})=>({id,date:day(n),gymId:"main",sets:[{done:true,warm:false,weight:20,reps,rir:2,...set}],...extra});
 const P=(h=[],s=[],c=[],a=[])=>E.longTermProfile(h,s,c,a,date,"main");
 check("empty is unobserved",P().confidence==="unobserved");
 check("future and stale excluded",P([record(-1),record(181)]).strengthDays===0);
 check("single observation insufficient",P([record(1)]).groups.Chest.confidence==="learning");
 const growth=[record(40,10),record(32,11),record(24,12),record(16,13),record(8,14)],a=P(growth);
 check("long-term matched improvement",a.groups.Chest.up===4&&a.groups.Chest.confidence==="established");
 check("chronological invariance",JSON.stringify(P(growth.slice().reverse()))===JSON.stringify(a));
 check("duplicate date not extra evidence",P([...growth,growth[0]]).groups.Chest.days===5);
 check("no cross-gym comparison",P(growth.map(h=>({...h,gymId:"other"}))).groups.Chest.comparisons===0);
 check("athlete-wide attendance",P(growth.map(h=>({...h,gymId:"other"}))).strengthDays===5);
 check("unknown RIR",P([record(2,10,{}, {rir:""}),record(1)]).groups.Chest.comparisons===0);
 check("pain/support/adapted excluded",P([record(5),record(4,12,{pain:true}),record(3,12,{support:true}),record(2,12,{adapted:true})]).groups.Chest.days===1);
 check("cleared history excluded",P([...growth,{id,date:day(4),cleared:true,sets:[]},record(2)]).groups.Chest.days===1);
 check("matched reps higher load",P([record(2),record(1,12,{}, {weight:22})]).groups.Chest.up===1);
 check("confounded load and reps ignored",P([record(2),record(1,10,{}, {weight:22})]).groups.Chest.comparisons===0);
 check("effort mismatch ignored",P([record(2),record(1,13,{}, {rir:5})]).groups.Chest.comparisons===0);
 check("repeated hard feedback caution",P([record(2,12,{feedback:"too-hard"}),record(1,12,{feedback:"too-hard"})]).groups.Chest.caution);
 check("old hard feedback expires",!P([record(30,12,{feedback:"too-hard"}),record(31,12,{feedback:"too-hard"})]).groups.Chest.caution);
 check("distinct poor recovery days",P([],[],[1,2,3].map(n=>({date:day(n),level:"reduced"}))).recovery.caution);
 check("duplicate check-ins not counted",!P([],[],Array(4).fill({date:day(1),level:"reduced"})).recovery.caution);
 check("two hard review days",P([], [1,2].map(n=>({date:day(n),sets:4,review:{effort:"hard"}}))).recovery.caution);
 check("cardio minutes and unique days",P([],[],[],[{date:day(1),minutes:30},{date:day(1),minutes:15},{date:day(31),minutes:30}]).cardio.recentMinutes===45&&P([],[],[],[{date:day(1),minutes:30},{date:day(1),minutes:15}]).cardio.days===1);
 const ctx={p,history:growth,sessions:[],checks:[],cardio:[],date,gym:"main",check:{}};
 check("coach topic",E.coachAnswer("profile",ctx).includes("5 strength days"));
 check("natural language routing",E.coachingQuestion("What have you learned?",ctx).topic==="profile");
 check("plan still generated",Array.isArray(E.adaptedPlan(p,1,growth,{},[],date,[],"main",[])));
 check("baseline cardio still 30",E.cardio(p,"good",[],1,false,{date}).minutes===30);
 return tests;
}
console.log(runProfileTests(E).length+" athlete profile checks passed");
