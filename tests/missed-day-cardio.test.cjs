const fs=require("node:fs"),path=require("node:path");
const E=new Function(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8")+"\nreturn Forge;")();
function tests(E){
 const p=E.defaults(),date="2026-12-01",out=[];
 const ok=(n,v)=>{if(!v)throw Error(n);out.push(n)};
 for(const reason of Object.keys(E.missedReasons))for(const flex of Object.keys(E.missedFlex)){
  const w=E.missedWorkoutPlan(p,date,date,reason,flex,null,[],[]);
  ok(reason+" "+flex+" missed",E.missedTrainingDay(w,date));
  const c=E.cardio(p,"good",[],2,false,{date,weekSchedule:w});
  ok(reason+" "+flex+" no cardio",c.type===null&&c.minutes===0&&c.missed===true);
  const tomorrow="2026-12-02";
  ok(reason+" "+flex+" normal next day",E.cardio(p,"good",[],3,false,{date:tomorrow,weekSchedule:w}).minutes===30);
  ok(reason+" "+flex+" forecast not cancelled",E.cardio(p,"good",[],3,false,{date,planDate:tomorrow,weekSchedule:w,forecast:true}).minutes===30);
 }
 const w=E.missedWorkoutPlan(p,date,date,"time","flexible",null,[],[]);
 ok("normal rest day retains cardio",E.cardio(p,"good",[],3,false,{date:"2026-12-02"}).minutes===30);
 ok("availability change retains missed date",E.missedTrainingDay(E.replanMissedWeek(p,date,"fixed",w,[],[]),date));
 ok("new week not blocked",!E.missedTrainingDay(E.effectiveWeek(p,"2026-12-07",w),"2026-12-07"));
 ok("coach response no cardio",E.coachAnswer("cardio",{p,history:[],sessions:[],checks:[],cardio:[],date,gym:"main",check:{},weekSchedule:w}).includes("no weights or cardio"));
 ok("clearing illness check does not cancel missed flag",E.cardio(p,"good",[],2,false,{date,weekSchedule:w,check:{missedReviewed:true}}).minutes===0);
 return out;
}
console.log(tests(E).length+" missed-day cardio checks passed");
