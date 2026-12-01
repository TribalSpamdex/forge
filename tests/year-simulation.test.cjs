const fs=require("node:fs"),path=require("node:path");
const E=new Function(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8")+"\nreturn Forge;")();
function simulate(E){
 const scenarios=[{name:"Beginner four-day",profile:{experience:"new"},stress:false},{name:"Experienced five-day",profile:{experience:"experienced",days:[1,2,3,4,5],goal:"fitness",allowHIIT:true},stress:false},{name:"Manual worker upper body",profile:{work:"manual",experience:"experienced"},excludeLegs:true,stress:true},{name:"Irregular training and two gyms",profile:{experience:"experienced"},stress:true,irregular:true}];
 const reports=[];
 for(const s of scenarios){
  const p={...E.defaults(),...s.profile};if(s.excludeLegs)for(const m of ["Quadriceps","Hamstrings","Glutes","Calves"])p.muscles[m]="exclude";
  const h=[],sessions=[],checks=[],cardio=[],weights=[],measurements=[],responses=[],states={},counts={days:0,training:0,cardio:0,intervals:0,hiit:0,rest:0,reentry:0,loadIncreases:0,prompts:0,baseline30:0,shortCardio:0,checks:0};
  const test=(v,msg)=>{counts.checks++;if(!v)throw Error(s.name+" day "+counts.days+": "+msg)};
  for(let i=0;i<365;i++){
   counts.days++;const d=new Date(Date.UTC(2025,0,6+i)),date=d.toISOString().slice(0,10),weekday=d.getUTCDay(),gym=s.irregular&&Math.floor(i/21)%2?"second":"main";
   const illness=s.stress&&[60,61,62,204].includes(i),fatigue=s.stress&&(i%23>=19||i%41===0),gap=s.irregular&&(i>=120&&i<143||i%17===0);
   let check={date,sleep:fatigue?5:8,fatigue:fatigue?"high":"low",soreness:"low",workload:fatigue?"heavy":"normal",ill:illness};
   check.level=E.readiness(check,checks.slice(-3)).level;checks.push(check);
   const ctx={p,history:h,sessions,checks,cardio,date,gym,check,recent:checks.slice(-4,-1),weights,measurements,trainingMode:"coach"};
   if(i%7===0){const prompt=E.coachPrompt(ctx,responses);if(prompt){counts.prompts++;responses.push({id:prompt.id,date,answer:"yes"});check=E.promptCheck(check,responses,date);ctx.check=check}}
   const ready=E.readiness(check,ctx.recent),block=E.trainingBlock(h,checks,date,sessions);
   if(block.phase==="reentry")counts.reentry++;
   const planned=!gap&&p.days.includes(weekday)?E.adaptedPlan(p,weekday,h,check,ctx.recent,date,checks,gym,sessions):[];
   test(!illness||planned.length===0,"illness strength");
   test(new Set(planned.map(x=>x.id)).size===planned.length,"duplicate planned exercise");
   let local=h.filter(x=>(x.gymId||"main")===gym||x.pain||x.cleared).map(x=>(x.gymId||"main")===gym||x.cleared?x:{...x,sets:[]});
   let total=0;
   for(const x of planned){
    test(E.eligible(p,x),"excluded or unavailable exercise");
    test(Number.isInteger(x.sets)&&x.sets>=1&&x.sets<=4&&x.min<=x.max,"invalid prescribed sets/reps");
    test(ready.level==="normal"||x.adapted&&x.rir>=4,"reduced readiness requires light plan");
    const t=E.guardedLoad(x,local,1,ready.level==="normal"?"good":"poor",ctx);
    if(t.suggested!==null&&t.suggested>t.weight){counts.loadIncreases++;test(t.decision.allowIncrease&&t.suggested/t.weight<=1.100001&&!x.adapted&&!x.support,"unsafe load increase")}
    const key=gym+":"+x.id,weight=t.suggested??t.weight??states[key]??20;states[key]=weight;
    const reps=fatigue?Math.max(1,x.min-1):x.max,rir=fatigue?1:x.adapted||x.support?4:3;
    h.push({id:x.id,date,gymId:gym,sets:Array.from({length:x.sets},()=>({done:true,warm:false,weight,reps,rir})),adapted:!!x.adapted,support:!!x.support,feedback:fatigue?"too-hard":"right"});
    total+=x.sets;
   }
   if(total)counts.training++;
   const c=gap?{type:null,minutes:0}:E.cardio(p,ready.level==="normal"?"good":"poor",cardio.filter(x=>(x.gymId||"main")===gym),weekday,planned.some(x=>x.pattern==="lower")||["recovery","reentry"].includes(block.phase),{date,gymId:gym,check,checks,sessions,strength:total>0,allHistory:cardio,allowHIIT:p.allowHIIT});
   test(!illness||c.minutes===0,"illness cardio");test(Number.isFinite(c.minutes)&&c.minutes>=0&&c.minutes<=120,"bad cardio duration");
   if(c.type){
    counts.cardio++;const aerobicPhase=E.cardioBaseline(cardio,date);
    if(aerobicPhase.learning){test(!["interval","hiit"].includes(c.format),"early intervals");if(ready.level==="normal"&&check.workload!=="heavy"){test(c.minutes===30,"baseline cardio not 30");counts.baseline30++}}
    if(c.format==="interval"||c.format==="hiit"){counts.intervals++;test(!total&&ready.level==="normal","interval on strength or poor recovery day");test(c.minutes===c.intervals.warmup+c.intervals.cooldown+c.intervals.rounds*(c.intervals.work+c.intervals.recover)/60+(c.intervals.steady||0),"interval arithmetic");if(c.format==="hiit"){counts.hiit++;test(p.allowHIIT===true&&p.experience==="experienced","HIIT not authorised")}}
    if(c.minutes<30)counts.shortCardio++;
    cardio.push({date,gymId:gym,type:c.type,minutes:c.minutes,format:c.format,effort:c.effort,reviewCapacity:fatigue?"less":"right",distance:c.minutes*.2,resistance:3,incline:0,hr:130});
   }else counts.rest++;
   if(total||c.type)sessions.push({date,day:weekday,gymId:gym,sets:total,review:{effort:fatigue?"hard":"right",feeling:fatigue?"tired":"okay",cardioCapacity:fatigue?"less":"right"}});
   if(i%3===0)weights.push({date,kg:80-i*.005});if(i%7===0)measurements.push({date,values:{Waist:90-i*.008}});
   if([13,89,179,364].includes(i)){const finalCtx={...ctx,history:h,sessions,cardio};const b=E.bodyComposition(p,weights,measurements,h,checks,date,gym),m=E.muscleDevelopment(p,h,date,gym,"coach",checks);test(typeof b.note==="string"&&Object.keys(m).length===E.muscles.length,"invalid trend output");test(typeof E.coachAnswer("reliability",finalCtx)==="string","coach answer failed")}
  }
  reports.push({name:s.name,...counts});
 }
 return reports;
}
console.log(JSON.stringify(simulate(E),null,2));
