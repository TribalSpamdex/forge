const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const scenarios=[{name:'new-four-day',experience:'new'},{name:'experienced-five-day',experience:'experienced',five:true},{name:'manual-upper-body',experience:'experienced',manual:true,noLegs:true},{name:'custom-fixed',experience:'experienced',custom:true},{name:'flexible-absences',experience:'experienced',absent:true},{name:'local-recovery',experience:'experienced',sore:true},{name:'illness-systemic',experience:'new',ill:true},{name:'two-gyms-equipment',experience:'experienced',gyms:true}],reports=[];
const shift=(i)=>new Date(Date.UTC(2025,0,6+i)).toISOString().slice(0,10),zero=Object.fromEntries(E.muscles.map(m=>[m,0]));
for(const scenario of scenarios){
 const p={...E.defaults(),experience:scenario.experience,minutes:55,goal:'muscle',work:scenario.manual?'manual':'active'};p.muscles={...p.muscles};if(scenario.five)p.days=[1,2,3,4,5];if(scenario.noLegs)for(const m of ['Quadriceps','Hamstrings','Glutes','Calves'])p.muscles[m]='exclude';
 const history=[],checks=[],sessions=[],cardio=[],phases={},dose=[],outcomes=[];let policy=null,consecutiveRecovery=0,maxRecovery=0,additions=0,reductions=0,maxSets=0;
 for(let i=0;i<365;i++){
  const date=shift(i),weekday=new Date(date).getUTCDay(),gym=scenario.gyms&&Math.floor(i/28)%2?'other':'main',ill=scenario.ill&&i>=140&&i<=145,fatigue=scenario.ill&&i%49>=42||scenario.manual&&i%63>=55,absent=scenario.absent&&(i%13===0||i>=84&&i<108),local=scenario.sore&&i%35>=27;
  const ratings={...zero,Chest:local?5:0};const check={date,level:ill?'rest':fatigue?'reduced':'normal',ill,sleep:fatigue?5:8,muscleSoreness:ratings,fatigue:fatigue?'high':'low'};checks.push(check);
  if(i%7===0||!policy){policy=E.periodisation(history,checks,date,sessions,p,gym);phases[policy.phase]=(phases[policy.phase]||0)+1;dose.push({...policy.targets});outcomes.push(policy.outcomes.length);if(policy.phase==='recovery')consecutiveRecovery++;else consecutiveRecovery=0;maxRecovery=Math.max(maxRecovery,consecutiveRecovery);
   const last=policy.ledger.at(-1);if(last?.effective===date){additions+=Object.values(last.changes).filter(v=>v>0).length;reductions+=Object.values(last.changes).filter(v=>v<0).length;assert(Object.values(last.changes).filter(v=>v>0).length<=(scenario.manual?1:2))}
   assert.deepEqual(policy.targets,E.periodisation([...history].reverse(),checks,date,JSON.parse(JSON.stringify(sessions)),p,gym).targets);
   const baseTargets=E.doseAnchor(p,date).targets;for(const m of E.muscles){assert(policy.targets[m]>=0&&policy.targets[m]<=baseTargets[m]+4);if(p.muscles[m]==='exclude')assert.equal(policy.targets[m],0)}
  }
  if(absent||!p.days.includes(weekday)||ill)continue;
  const plans=E.allocateDose(p,policy.targets).find(r=>r.day===weekday)?.items||[];const saved=JSON.stringify(plans);
  for(const x of plans){
   const adaptation=fatigue||['recovery','reentry'].includes(policy.phase)||local&&[x.muscle,...E.secondary(x)].includes('Chest'),n=adaptation?Math.max(1,Math.floor(x.sets*.65)):x.sets;assert(n>=1&&n<=4);maxSets=Math.max(maxSets,n);const effort=E.effortPolicy(p,policy,{...x,adapted:adaptation});assert(effort.min>=1&&(!adaptation||effort.min>=4));if(effort.min===1){assert.equal(p.experience,'experienced');assert(policy.buildWeeks>=Math.max(2,policy.length-2));assert(/fly|isolation|raise|curl|extension|pushdown|rotation|flexion|stability|forearm|abduction/.test(x.movement));assert(!x.volumeTrial)}
   // Bounded progress, plateaus, declines and changed gyms; no endless successful overload.
   const stage=Math.floor(i/28)%6,reps=stage===4?Math.max(8,x.min-1):stage===5?x.min:x.min+Math.min(3,Math.floor(i/14)%4),weight=20+Math.min(12,Math.floor(i/28));
   history.push({id:x.id,date,gymId:gym,sets:Array.from({length:n},()=>({done:true,warm:false,weight,reps,rir:adaptation?4:3})),adapted:adaptation,support:!!x.support,complete:true,prescribedSets:n,feedback:fatigue?'too-hard':'right',restFeedback:'right',pump:i%3===0?'none':'strong',burn:i%3===0?'none':'low'});
  }
  sessions.push({date,gymId:gym,kind:scenario.custom?'custom':'planned',sets:plans.reduce((n,x)=>n+x.sets,0),complete:true,doseAnchor:E.doseAnchor(p,date,policy.targets,policy),review:{effort:fatigue?'hard':'right',feeling:fatigue?'exhausted':'okay'}});assert.equal(JSON.stringify(plans),saved);
  const c=E.cardio(p,fatigue?'poor':'good',cardio,weekday,false,{date,check,checks,strength:true,sessions,gymId:gym,allHistory:cardio});assert(c.minutes>=0&&c.minutes<=120);if(c.type)cardio.push({...c,date,gymId:gym});
 }
 assert(maxRecovery<=3,'stale feedback trapped recovery');const last=E.periodisation(history,checks,shift(365),sessions,p,'main');assert(last.activeWeeks<=53);assert(last.outcomes.length>=2,'multiple blocks did not review');
 reports.push({name:scenario.name,days:365,strengthDates:new Set(history.map(h=>h.date)).size,records:history.length,phases,additions,reductions,maxSets,maxConsecutiveRecoveryWeeks:maxRecovery,blocksReviewed:last.outcomes.length,minimumWeeklyTarget:Math.min(...dose.flatMap(d=>Object.values(d))),maximumWeeklyTarget:Math.max(...dose.flatMap(d=>Object.values(d))),limitation:'Synthetic software evidence; no physiological efficacy conclusion'});
}
const result={timestamp:new Date().toISOString(),scenarios:reports};if(process.env.FORGE_EVIDENCE){fs.mkdirSync(process.env.FORGE_EVIDENCE,{recursive:true});fs.writeFileSync(path.join(process.env.FORGE_EVIDENCE,'periodisation-years.json'),JSON.stringify(result,null,2))}console.log(JSON.stringify(result,null,2));
