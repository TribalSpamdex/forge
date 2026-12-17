/* FORGE v1.38.0 – independent local coaching rules */
const FORGE_ENGINE_VERSION="1.38.0";
const Forge = (function engine(){
const rows=[
["Chest","push","Machine","Seated chest press|Incline chest press|Decline chest press|Pec deck|Converging chest press"],
["Chest","push","Dumbbells","Flat dumbbell press|Incline dumbbell press|Decline dumbbell press|Dumbbell fly|Incline dumbbell fly|Neutral grip dumbbell press"],
["Chest","push","Cable","Standing cable fly|Low to high cable fly|High to low cable fly|Seated cable chest press|Single arm cable chest press"],
["Chest","push","Barbell","Flat barbell bench press|Incline barbell bench press|Decline barbell bench press|Close grip bench press"],
["Chest","push","Smith","Smith flat press|Smith incline press|Smith decline press"],
["Chest","push","Bodyweight","Push-up|Incline push-up|Decline push-up|Chest dip"],
["Back","pull","Machine","Seated row machine|Chest supported row machine|Lat pulldown machine|High row machine|Low row machine|Reverse grip pulldown machine|Assisted pull-up"],
["Back","pull","Cable","Seated cable row|Wide grip cable row|Neutral grip pulldown|Wide grip pulldown|Underhand pulldown|Single arm cable row|Single arm pulldown|Straight arm pulldown"],
["Back","pull","Dumbbells","One arm dumbbell row|Chest supported dumbbell row|Incline dumbbell row|Dumbbell pullover"],
["Back","pull","Barbell","Bent over barbell row|Pendlay row|Landmine row"],
["Back","pull","Bodyweight","Pull-up|Chin-up|Inverted row"],
["Back","pull","Smith","Smith bent over row|Smith inverted row"],
["Shoulders","push","Machine","Seated shoulder press|Lateral raise machine|Reverse pec deck"],
["Shoulders","push","Dumbbells","Seated dumbbell shoulder press|Arnold press|Dumbbell lateral raise|Incline lateral raise|Dumbbell front raise|Bent over reverse fly|Chest supported rear delt fly"],
["Shoulders","push","Cable","Cable lateral raise|Behind body cable lateral raise|Cable front raise|Cable shoulder press|Cable reverse fly|Face pull"],
["Shoulders","push","Barbell","Standing overhead press|Seated barbell press|Landmine shoulder press"],
["Shoulders","push","Smith","Smith shoulder press"],
["Biceps","pull","Machine","Preacher curl machine|Seated biceps curl machine"],
["Biceps","pull","Dumbbells","Alternating dumbbell curl|Seated dumbbell curl|Incline dumbbell curl|Hammer curl|Concentration curl|Spider curl|Dumbbell preacher curl"],
["Biceps","pull","Cable","Standing cable curl|Behind body cable curl|Rope hammer curl|Single arm cable curl|Cable preacher curl|High cable curl"],
["Biceps","pull","Barbell","Barbell curl|EZ bar curl|EZ preacher curl|Reverse barbell curl"],
["Triceps","push","Machine","Triceps extension machine|Seated dip machine"],
["Triceps","push","Cable","Rope pushdown|Straight bar pushdown|V bar pushdown|Single arm pushdown|Overhead rope extension|Single arm overhead cable extension|Cable kickback"],
["Triceps","push","Dumbbells","Lying dumbbell extension|Seated overhead dumbbell extension|Single arm overhead dumbbell extension|Dumbbell kickback"],
["Triceps","push","Barbell","EZ bar skull crusher|Close grip barbell press"],
["Triceps","push","Bodyweight","Close grip push-up|Triceps dip"],
["Forearms","pull","Dumbbells","Dumbbell wrist curl|Reverse wrist curl|Farmer hold|Dumbbell reverse curl"],
["Forearms","pull","Cable","Cable wrist curl|Cable reverse curl"],
["Forearms","pull","Barbell","Barbell wrist curl|Reverse wrist curl barbell"],
["Core","core","Bodyweight","Crunch|Reverse crunch|Dead bug|Bird dog|Hanging knee raise|Lying leg raise|Bicycle crunch"],
["Core","core","Cable","Cable crunch|Pallof press|Cable woodchop"],
["Core","core","Machine","Abdominal crunch machine|Torso rotation machine|Captain chair knee raise"],
["Core","core","Dumbbells","Weighted crunch|Dumbbell side bend"],
["Quadriceps","lower","Machine","Leg press|Horizontal leg press|Hack squat|Pendulum squat|Leg extension|Single leg press|Belt squat"],
["Quadriceps","lower","Dumbbells","Goblet squat|Dumbbell split squat|Dumbbell step-up|Dumbbell reverse lunge"],
["Quadriceps","lower","Barbell","Back squat|Front squat|Barbell split squat"],
["Quadriceps","lower","Smith","Smith squat|Smith split squat"],
["Quadriceps","lower","Bodyweight","Bodyweight squat|Reverse lunge|Step-up"],
["Hamstrings","lower","Machine","Seated leg curl|Lying leg curl|Standing leg curl"],
["Hamstrings","lower","Dumbbells","Dumbbell Romanian deadlift|Single leg Romanian deadlift"],
["Hamstrings","lower","Barbell","Romanian deadlift|Conventional deadlift|Good morning"],
["Hamstrings","lower","Smith","Smith Romanian deadlift"],
["Glutes","lower","Machine","Hip thrust machine|Glute kickback machine|Hip abduction machine|45 degree back extension"],
["Glutes","lower","Cable","Cable kickback glute|Cable pull through|Standing cable hip abduction"],
["Glutes","lower","Barbell","Barbell hip thrust|Sumo deadlift"],
["Glutes","lower","Bodyweight","Glute bridge|Single leg glute bridge"],
["Calves","lower","Machine","Standing calf raise|Seated calf raise|Leg press calf raise"],
["Calves","lower","Dumbbells","Dumbbell standing calf raise|Single leg calf raise with dumbbell"],
["Calves","lower","Smith","Smith calf raise"],
["Chest","push","Bands","Band chest press|Band fly"],
["Back","pull","Bands","Band seated row|Band pulldown"],
["Shoulders","push","Bands","Band lateral raise|Band shoulder press|Band pull apart"],
["Biceps","pull","Bands","Band curl|Band hammer curl"],
["Triceps","push","Bands","Band pushdown|Band overhead extension"],
["Quadriceps","lower","Bands","Band squat|Band leg extension"],
["Hamstrings","lower","Bands","Band leg curl"],
["Glutes","lower","Bands","Band glute bridge|Band hip abduction"]
];
rows.push(...[["Chest","push","Machine","Plate loaded horizontal chest press|Plate loaded incline chest press|Plate loaded decline chest press|Single arm chest press machine|Standing chest press machine|Machine chest fly"],["Chest","push","Cable","Incline cable press|Decline cable press|Supine cable fly|Single arm cable fly|Seated cable fly"],["Chest","push","Dumbbells","Dumbbell floor press|Single arm dumbbell bench press|Dumbbell squeeze press"],["Back","pull","Machine","Plate loaded high row|Plate loaded low row|Iso lateral pulldown|Iso lateral chest supported row|Machine pullover|Wide grip seated row machine|Neutral grip seated row machine|T bar row machine"],["Back","pull","Cable","Close grip pulldown|Half kneeling single arm pulldown|Standing cable row|Chest supported cable row|High cable row|Rope pullover"],["Back","pull","Dumbbells","Seal dumbbell row|Neutral grip chest supported dumbbell row|Two arm dumbbell row"],["Shoulders","push","Machine","Plate loaded shoulder press|Iso lateral shoulder press|Seated rear delt machine|Single arm lateral raise machine"],["Shoulders","push","Cable","Seated cable lateral raise|Single arm cable rear delt fly|Cross body cable rear delt fly|High cable face pull"],["Shoulders","push","Dumbbells","Standing dumbbell shoulder press|Single arm seated dumbbell press|Lean away lateral raise|Seated dumbbell lateral raise|Side lying lateral raise|Incline rear delt raise"],["Biceps","pull","Machine","Single arm preacher curl machine|Plate loaded preacher curl"],["Biceps","pull","Cable","EZ attachment cable curl|Straight bar cable curl|Bayesian cable curl|Reverse grip cable curl|Seated cable curl"],["Biceps","pull","Dumbbells","Cross body hammer curl|Zottman curl|Standing supinating curl|Seated hammer curl"],["Triceps","push","Machine","Plate loaded dip machine|Single arm triceps extension machine|Assisted dip"],["Triceps","push","Cable","Reverse grip pushdown|Cross body cable extension|Lying cable triceps extension|Seated overhead cable extension"],["Triceps","push","Dumbbells","Neutral grip dumbbell floor press|Cross body dumbbell extension|Incline dumbbell skull crusher"],["Forearms","pull","Cable","Behind back cable wrist curl|Cable wrist extension"],["Forearms","pull","Dumbbells","Dumbbell pronation|Dumbbell supination|Seated wrist extension"],["Core","core","Bodyweight","Bent knee crunch|Heel taps|Seated knee tuck|Alternating toe touch|Standing cross body crunch|Side crunch"],["Core","core","Cable","Kneeling rope crunch|Standing cable crunch|Low to high woodchop|High to low woodchop"],["Core","core","Machine","Seated abdominal crunch|Kneeling abdominal crunch machine"],["Quadriceps","lower","Machine","45 degree leg press|Plate loaded leg extension|Single leg extension|V squat machine|Leverage squat machine|Vertical leg press"],["Quadriceps","lower","Dumbbells","Heel elevated goblet squat|Dumbbell walking lunge|Dumbbell lateral lunge|Dumbbell Bulgarian split squat"],["Quadriceps","lower","Smith","Smith front squat|Smith reverse lunge|Smith heel elevated squat"],["Hamstrings","lower","Machine","Single leg seated curl|Single leg lying curl|Nordic curl assisted machine"],["Hamstrings","lower","Cable","Standing cable leg curl|Prone cable leg curl"],["Glutes","lower","Machine","Plate loaded hip thrust|Standing hip extension machine|Seated hip abduction"],["Glutes","lower","Dumbbells","Dumbbell hip thrust|Dumbbell glute bridge"],["Glutes","lower","Smith","Smith hip thrust|Smith glute bridge"],["Calves","lower","Machine","Horizontal leg press calf raise|Donkey calf raise machine|Single leg calf raise machine"],["Calves","lower","Bodyweight","Standing bodyweight calf raise|Single leg bodyweight calf raise"],["Calves","lower","Dumbbells","Seated dumbbell calf raise"],["Back","pull","Bands","Band single arm row|Band straight arm pulldown|Band high row"],["Shoulders","push","Bands","Band reverse fly|Band face pull"],["Core","core","Bands","Band Pallof press|Band woodchop"],["Triceps","push","Bands","Band kickback|Band single arm pushdown"]]);
rows.push(...[["Chest","push","Machine","Independent arm flat chest press|Independent arm incline press|Standing plate loaded chest press"],["Chest","push","Dumbbells","Incline neutral grip dumbbell press|Decline neutral grip dumbbell press|Incline dumbbell squeeze press|Alternating dumbbell bench press|Single arm dumbbell floor press"],["Chest","push","Cable","Standing alternating cable press|Half kneeling single arm cable press|Incline single arm cable press|Low cable cross-over|High cable cross-over"],["Chest","push","Barbell","Paused bench press|Spoto press|Barbell floor press"],["Chest","push","Bodyweight","Deficit push-up|Ring push-up|Suspension chest press|Kneeling push-up"],["Back","pull","Machine","Independent arm high row|Independent arm low row|Plate loaded wide grip pulldown|Assisted neutral grip pull-up"],["Back","pull","Cable","Supinated seated cable row|Rope seated cable row|Standing single arm high row|Kneeling straight arm pulldown|Single arm lat prayer"],["Back","pull","Dumbbells","Kneeling bench supported dumbbell row|Elbows out dumbbell row|Dumbbell seal row wide grip"],["Back","pull","Barbell","Underhand barbell row|Chest supported barbell row|Meadows row|Barbell seal row"],["Back","pull","Bodyweight","Neutral grip pull-up|Wide grip pull-up|Suspension row|Feet elevated inverted row"],["Shoulders","push","Cable","Low pulley single arm lateral raise|Cross body cable lateral raise|Half kneeling cable shoulder press|Rope front raise"],["Shoulders","push","Dumbbells","Standing Arnold press|Dumbbell scaption raise|Seated rear delt fly|Prone incline Y raise"],["Shoulders","push","Barbell","Push press|Single arm landmine press|Half kneeling landmine press"],["Biceps","pull","Dumbbells","Prone incline dumbbell curl|Single arm concentration hammer curl|Standing alternating hammer curl"],["Biceps","pull","Barbell","Wide grip EZ curl|Close grip EZ curl|Barbell drag curl"],["Biceps","pull","Cable","Dual cable high curl|Face away single arm cable curl|Cable drag curl"],["Triceps","push","Cable","Dual rope overhead extension|Single arm reverse grip pushdown|Straight bar overhead extension|Incline cable skull crusher"],["Triceps","push","Dumbbells","Tate press|Dumbbell rolling triceps extension|Single dumbbell lying extension"],["Triceps","push","Bodyweight","Diamond push-up|Bodyweight triceps extension on bar"],["Forearms","pull","Dumbbells","Dumbbell wrist radial deviation|Dumbbell wrist ulnar deviation|Dumbbell finger curl"],["Forearms","pull","Barbell","Behind back barbell wrist curl|Barbell finger curl"],["Core","core","Bodyweight","Bent knee reverse crunch|Alternating dead bug|Hanging straight leg raise|Stability ball crunch|V-up|Alternating V-up"],["Core","core","Cable","Half kneeling Pallof press|Seated cable woodchop|Standing anti-rotation cable press"],["Quadriceps","lower","Machine","Single leg horizontal press|Sissy squat machine|Plate loaded belt squat"],["Quadriceps","lower","Barbell","Zercher squat|Paused front squat|High bar squat|Barbell reverse lunge"],["Quadriceps","lower","Bodyweight","Supported split squat|Bodyweight lateral lunge|Cyclist squat"],["Hamstrings","lower","Bodyweight","Nordic hamstring curl|Sliding leg curl|Single leg sliding curl"],["Hamstrings","lower","Barbell","Stiff leg deadlift|Deficit Romanian deadlift"],["Glutes","lower","Machine","Standing hip abduction machine|Prone hip extension machine"],["Glutes","lower","Bodyweight","Frog pump|Quadruped hip extension|Side lying hip abduction"],["Glutes","lower","Dumbbells","Single leg dumbbell hip thrust|Dumbbell sumo squat"],["Calves","lower","Machine","Calf raise on hack squat|Single leg seated calf raise"],["Calves","lower","Bands","Band seated calf press|Band standing calf raise"]]);
rows.push(...[["Chest","push","Bands","Single arm band chest press|Band incline chest press|Band decline chest press|Low to high band fly|High to low band fly"],["Chest","push","Smith","Smith floor press|Smith close grip bench press"],["Chest","push","Cable","Cable floor press|Low pulley incline fly|High pulley decline fly"],["Back","pull","Bands","Band bent over row|Band standing row|Band single arm pulldown|Band assisted pull-up|Band face-down pullover"],["Back","pull","Machine","Plate loaded neutral grip row|Plate loaded wide grip row|Single arm seated row machine|Single arm assisted pulldown"],["Back","pull","Cable","Single arm seated high cable row|Half kneeling cable row|Dual cable pulldown|Wide grip high cable row"],["Shoulders","push","Bands","Band front raise|Single arm band shoulder press|Single arm band lateral raise|Band upright row"],["Shoulders","push","Bodyweight","Pike push-up|Elevated pike push-up"],["Shoulders","push","Cable","Cable upright row|Cable scaption raise|Prone cable rear delt fly"],["Shoulders","push","Dumbbells","Chest supported dumbbell Y raise|Dumbbell upright row"],["Biceps","pull","Bands","Single arm band curl|Band reverse curl|Band preacher curl"],["Biceps","pull","Dumbbells","Dumbbell drag curl|Standing reverse dumbbell curl"],["Triceps","push","Bands","Band lying triceps extension|Single arm band overhead extension|Band cross body extension"],["Triceps","push","Cable","High cable overhead rope extension|Dual cable kickback|Single arm lying cable extension"],["Forearms","pull","Bands","Band wrist curl|Band wrist extension|Band pronation|Band supination"],["Forearms","pull","Cable","Cable pronation|Cable supination|Cable finger curl"],["Core","core","Bodyweight","Suitcase march without weight|Quadruped alternating reach|Seated alternating knee lift|Supine alternating straight leg lower|Stability ball reverse crunch"],["Core","core","Dumbbells","Dumbbell Russian twist|Dumbbell dead bug|Dumbbell standing woodchop"],["Core","core","Bands","Band kneeling crunch|Band reverse woodchop|Band standing crunch"],["Quadriceps","lower","Bands","Band front squat|Band split squat|Band reverse lunge|Terminal knee extension with band"],["Quadriceps","lower","Cable","Cable squat|Cable reverse lunge|Cable split squat|Cable leg extension"],["Quadriceps","lower","Bodyweight","Forward lunge|Walking lunge|Lateral step-up|Assisted sissy squat"],["Hamstrings","lower","Bands","Standing band leg curl|Seated band leg curl|Band Romanian deadlift"],["Hamstrings","lower","Dumbbells","Dumbbell stiff leg deadlift|Dumbbell staggered stance Romanian deadlift"],["Hamstrings","lower","Cable","Cable Romanian deadlift|Single leg cable Romanian deadlift"],["Glutes","lower","Bands","Standing band hip extension|Side lying band hip abduction|Band clamshell|Banded lateral walk"],["Glutes","lower","Cable","Standing cable hip extension|Cable hip thrust"],["Glutes","lower","Bodyweight","Side lying clamshell|Single leg hip thrust|Frog bridge"],["Calves","lower","Cable","Standing cable calf raise|Single leg cable calf raise"],["Calves","lower","Smith","Smith seated calf raise|Single leg Smith calf raise"],["Calves","lower","Bands","Single leg band calf press"]]);
const library=rows.flatMap(([muscle,pattern,equipment,names])=>names.split("|").map(name=>({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,muscle,pattern,equipment})));
const originalExercises=new Map(library.map(x=>[x.id,x]));
const assistanceIds=new Set(["assisted-pull-up","assisted-neutral-grip-pull-up","assisted-dip","nordic-curl-assisted-machine","band-assisted-pull-up"]);
function loadMode(x){
 if(x?.loading)return x.loading;
 if(assistanceIds.has(x?.id))return "assistance";
 if(x?.equipment==="Bodyweight")return /pull-up|chin-up|dip|push-up/.test(x.id)?"added":"bodyweight";
 return "external";
}
function loadDelta(x,b,a){return (Number(b)-Number(a))*(loadMode(x)==="assistance"?-1:1)}
function validCustomLifts(list){
 if(list===undefined)return true;
 if(!Array.isArray(list)||list.length>200||new Set(list.map(v=>v?.id)).size!==list.length)return false;
 return list.every(v=>v&&/^lift-[a-f0-9-]{36}$/.test(v.id)&&typeof v.name==="string"&&v.name.trim().length>0&&v.name.length<=60&&/^[\p{L}\p{N} ._()'-]+$/u.test(v.name)&&originalExercises.has(v.base)&&!retiredExercise(originalExercises.get(v.base))&&equipment.includes(v.equipment)&&["external","assistance","added","bodyweight"].includes(v.loading)&&/^(main|gym-\d+x*)$/.test(v.gym));
}
function setCustomLifts(list=[],gym="main"){
 library.length=originalExercises.size;
 for(const v of list){
  const base=originalExercises.get(v.base);
  library.push({...base,id:v.id,name:v.name,equipment:v.equipment,loading:v.loading,baseLift:v.base,customGym:v.gym,away:v.gym!==gym});
 }
}
function movement(x){
 if(x.baseLift)return originalExercises.get(x.baseLift).movement;
 const n=x.name.toLowerCase();
 switch(x.muscle){
 case "Chest":return /fly|flye|pec deck|cross-over/.test(n)?"chest-fly":/incline|low to high/.test(n)?"incline-press":/decline|dip|high to low/.test(n)?"decline-press":"horizontal-press";
 case "Back":return /pullover|straight arm/.test(n)?"lat-isolation":/pulldown|pull-up|chin-up/.test(n)?"vertical-pull":"horizontal-pull";
 case "Shoulders":return /rear delt|reverse|face pull|pull apart|y raise/.test(n)?"rear-delt":/lateral raise/.test(n)?"lateral-raise":/front raise/.test(n)?"front-raise":"overhead-press";
 case "Biceps":return /hammer|reverse|zottman/.test(n)?"neutral-curl":"curl";
 case "Triceps":return /overhead|skull|lying|cross body/.test(n)?"lengthened-extension":/press|dip|push-up/.test(n)?"triceps-press":"pushdown";
 case "Quadriceps":return /extension/.test(n)?"knee-extension":/lunge|split|step-up|single leg/.test(n)?"single-leg":"knee-dominant";
 case "Hamstrings":return /curl/.test(n)?"knee-flexion":"hip-hinge";
 case "Glutes":return /abduction/.test(n)?"hip-abduction":/deadlift|back extension|pull through/.test(n)?"hip-hinge":"hip-extension";
 case "Calves":return /seated/.test(n)?"seated-calf":"standing-calf";
 case "Core":return /pallof|bird dog|dead bug/.test(n)?"stability":/woodchop|rotation|bicycle|side|cross body/.test(n)?"rotation":"trunk-flexion";
 default:return "forearm";
 }}
function isolation(x){
 const pattern=movement(x);
 if(["rear-delt","standing-calf","seated-calf"].includes(pattern))return true;
 return /fly|isolation|raise|curl|extension|pushdown|rotation|flexion|stability|forearm|abduction/.test(pattern)&&!["hip-extension","knee-dominant"].includes(pattern);
}
library.forEach(x=>{x.movement=movement(x);if(x.muscle==="Shoulders"&&x.movement==="rear-delt")x.pattern="pull";x.rest=isolation(x)?90:150;});
const muscles=[...new Set(library.map(x=>x.muscle))],equipment=[...new Set(library.map(x=>x.equipment))];
const defaults=()=>({goal:"balanced",repStyle:"auto",name:"",age:"",weight:"",height:"",experience:"new",work:"active",minutes:45,cardio:30,days:[1,2,4,5],muscles:Object.fromEntries(muscles.map(m=>[m,"develop"])),equipment:[...equipment],excluded:[],preferred:[],unavailable:[]});
// Keep retired exercise IDs for old logs, drafts and backups.
const retiredFloorLifts=new Set([
 "dumbbell-floor-press","neutral-grip-dumbbell-floor-press","single-arm-dumbbell-floor-press",
 "barbell-floor-press","smith-floor-press","cable-floor-press","weighted-crunch",
 "dumbbell-russian-twist","dumbbell-dead-bug","dumbbell-glute-bridge","smith-glute-bridge"
]);
const retiredExercise=x=>retiredFloorLifts.has(x.id);
const eligible=(p,x)=>!x.away&&!retiredExercise(x)&&x.name!=="Farmer hold"&&p.muscles[x.muscle]&&p.muscles[x.muscle]!=="exclude"&&p.equipment.includes(x.equipment)&&!p.excluded.includes(x.id)&&!(p.unavailable||[]).includes(x.id);
const rank=(p,x)=> (p.preferred.includes(x.id)?100:0)+Math.max(-5,Math.min(5,p.learnedScores?.[x.id]||0))+({Machine:8,Cable:7,Dumbbells:6,Smith:5,Barbell:4,Bands:3,Bodyweight:2}[x.equipment]||0);
const goals=["balanced","strength","muscle","fitness"];
const repStyles=["auto","moderate","higher"];
function repRange(p,x){let iso=isolation(x);if(p.repStyle==="higher")return iso?[15,20]:[12,18];if(p.repStyle==="moderate")return iso?[12,18]:[10,15];switch(p.goal){case "strength":return iso?[10,15]:[6,10];case "muscle":return iso?[12,18]:[8,12];case "fitness":return iso?[12,20]:[10,15];default:return iso?[12,18]:[8,12]}}
// Prior layout retained to distinguish old defaults from recorded dose reductions.
function previousBasePlan(p,day){
 const idx=p.days.indexOf(day);if(idx<0)return [];
 const all=library.filter(x=>eligible(p,x)),upper=all.some(x=>x.pattern!=="lower"&&x.pattern!=="core"),lower=all.some(x=>x.pattern==="lower");
 let group=lower&&upper?(idx%2===0?["push","pull","core"]:["lower","core"]):lower?["lower","core"]:idx%2===0?["push","core"]:["pull","core"];
 if(!all.some(x=>group.includes(x.pattern)&&x.pattern!=="core"))group=lower?["lower","core"]:["push","pull","core"];
 const pool=all.filter(x=>group.includes(x.pattern));const priorities=["Chest","Back","Quadriceps","Hamstrings","Glutes","Shoulders","Triceps","Biceps","Calves","Forearms","Core"];
 let unique=[...new Set(pool.map(x=>x.muscle))].sort((a,b)=>Number(p.muscles[b]==="priority")-Number(p.muscles[a]==="priority")||priorities.indexOf(a)-priorities.indexOf(b));
 // Rotate equal-priority groups on the second exposure when time is limited.
 if(idx>=2&&Number(p.minutes)<55){for(const mode of ["priority","develop","maintain"]){let indexes=unique.map((m,i)=>p.muscles[m]===mode?i:-1).filter(i=>i>=0);if(indexes.length>1){let values=indexes.map(i=>unique[i]),offset=Math.ceil(values.length/2);indexes.forEach((i,j)=>unique[i]=values[(j+offset)%values.length])}}}
 const budget=Math.max(15,Math.min(120,Number(p.minutes)||45)),out=[];let remaining=budget-4;
 function add(x,extra=false){let sets=p.legacySetBaseline?(p.muscles[x.muscle]==="maintain"||p.experience==="new"||p.goal==="fitness"||extra?2:3):p.muscles[x.muscle]==="maintain"?2:3;let cost=2+sets*(isolation(x)?1.7:2.5);if(cost>remaining||out.length>=8)return false;remaining-=cost;let [min,max]=repRange(p,x);out.push({...x,sets,min,max});return true}
 function candidates(m){return pool.filter(x=>x.muscle===m&&!out.some(y=>y.id===x.id)).sort((a,b)=>rank(p,b)-rank(p,a)+Number(!isolation(b))*3-Number(!isolation(a))*3)}
 for(let m of unique){let a=candidates(m);if(a.length){let first=a[0];if(idx>=2&&!p.preferred.includes(first.id)){let alt=a.find(x=>x.movement!==first.movement&&!isolation(x)&&rank(p,x)>=rank(p,first)-3);if(alt)first=alt}add(first)}}
 for(let m of unique){if(p.muscles[m]==="maintain"||m==="Core")continue;let a=candidates(m),prev=out.find(x=>x.muscle===m);if(!prev)continue;let alt=a.find(x=>x.movement!==prev.movement);if(alt)add(alt,true)}
 return out;
}
function previousPlan(p,day){
 const dates=[...new Set(p.days)].sort((a,b)=>(a+6)%7-(b+6)%7);
 if(dates.length!==5)return previousBasePlan({...p,days:dates},day);
 if(!dates.includes(day))return [];
 // Redistribute existing weekly working sets over five days, rather than adding volume.
 // Balance the existing weekly dose across five normal training days. Recovery is applied separately.
 const support=dates[2],baseDays=dates.filter(d=>d!==support),base={...p,days:baseDays};
 const schedules=Object.fromEntries(baseDays.map(d=>[d,previousBasePlan(base,d).map(x=>({...x}))]));
 const donors=baseDays.flatMap(d=>schedules[d].map(x=>({day:d,x})));
 // Share complete exercise blocks across the week without hollowing out a donor day.
 const total=donors.length,minimum=Math.max(1,Math.floor(total/5)),wanted=Math.min(6,Math.max(1,Math.round(total/5))),supportPlan=[],muscleUsed=new Set();let remaining=Math.max(15,Math.min(120,Number(p.minutes)||45))-4;
 while(supportPlan.length<wanted){
  const choices=donors.filter(({day,x})=>schedules[day].includes(x)&&schedules[day].length>minimum&&!muscleUsed.has(x.muscle)&&2+x.sets*(isolation(x)?1.7:2.5)<=remaining)
   .sort((a,b)=>schedules[b.day].length-schedules[a.day].length||schedules[b.day].reduce((n,x)=>n+x.sets,0)-schedules[a.day].reduce((n,x)=>n+x.sets,0)||Number(p.muscles[b.x.muscle]==="priority")-Number(p.muscles[a.x.muscle]==="priority"));
  const donor=choices[0];if(!donor)break;const x=donor.x;
  schedules[donor.day]=schedules[donor.day].filter(y=>y!==x);remaining-=2+x.sets*(isolation(x)?1.7:2.5);muscleUsed.add(x.muscle);
  supportPlan.push({...x,sets:x.sets,redistributed:true});
 }
 return day===support?supportPlan:schedules[day]||[];
}
const mainMuscles=["Chest","Back","Quadriceps","Hamstrings","Glutes","Shoulders"];
const accessoryMuscles=["Calves","Biceps","Triceps","Core","Forearms"];
function isAccessoryIsolation(x){
 return ["Biceps","Triceps","Forearms"].includes(x.muscle)&&isolation(x);
}
function isMainLift(x){
 return mainMuscles.includes(x.muscle)&&!isolation(x);
}
function compatibleTrial(from,to){
 return !!from&&!!to&&from.id!==to.id&&from.muscle===to.muscle&&!retiredExercise(to)
  &&(isMainLift(from)?isMainLift(to)&&from.movement===to.movement:isAccessoryIsolation(from)&&isAccessoryIsolation(to));
}
function exerciseSlotChoice(choices,gym,day,from){
 return (Array.isArray(choices)?choices:[]).find(x=>x?.gym===gym&&x.day===day&&x.from===from);
}
function validExerciseChoices(choices){
 if(choices===undefined)return true;
 if(!Array.isArray(choices)||choices.length>500)return false;
 const keys=new Set();
 return choices.every(x=>{
  if(!x||typeof x.gym!=="string"||!/^(main|gym-\d+x*)$/.test(x.gym)||!Number.isInteger(x.day)||x.day<0||x.day>6||(!x.kept&&!x.trial))return false;
  const from=library.find(y=>y.id===x.from),fits=id=>compatibleTrial(from,library.find(y=>y.id===id)),key=x.gym+":"+x.day+":"+x.from;
  if(keys.has(key)||x.kept!==undefined&&!fits(x.kept))return false;
  keys.add(key);
  return x.trial===undefined||x.trial&&fits(x.trial.id)&&x.trial.id!==x.kept&&Array.isArray(x.trial.dates)&&x.trial.dates.length>=1&&x.trial.dates.length<=2
   &&x.trial.dates.every((d,i)=>validDate(d)&&(!i||d>x.trial.dates[i-1]));
 });
}
function recordExerciseTrial(choices,gym,day,from,id,date){
 const prior=exerciseSlotChoice(choices,gym,day,from);
 if(prior?.kept===id)return choices;
 const dates=[...new Set([...(prior?.trial?.id===id?prior.trial.dates:[]),date])].sort().slice(-2);
 const others=(choices||[]).filter(x=>x!==prior);
 return [...others,{gym,day,from,kept:prior?.kept,trial:{id,dates}}];
}
function programmeTier(p,x){
 return p.muscles[x.muscle]==="priority"?0:mainMuscles.includes(x.muscle)?1:2;
}
function orderProgramme(p,entries){
 const chest=entries.some(x=>x.muscle==="Chest"),back=entries.some(x=>x.muscle==="Back");
 const focus=p.days.length===5&&chest!==back?(chest?"Chest":"Back"):null;
 const accessoryMovement=x=>isolation(x)||x.movement==="rear-delt";
 return entries.sort((a,b)=>programmeTier(p,a)-programmeTier(p,b)
  ||Number(b.muscle===focus)-Number(a.muscle===focus)
  ||Number(accessoryMovement(a))-Number(accessoryMovement(b)));
}

function fiveDayPools(p,available,days){
 if(selectedSplit(p,available)||days.length!==5||!available.some(x=>x.muscle==="Chest")||!available.some(x=>x.muscle==="Back"))return null;
 const push=available.filter(x=>x.pattern==="push"||x.muscle==="Core");
 const pull=available.filter(x=>x.pattern==="pull"||x.muscle==="Core");
 const lower=available.filter(x=>x.pattern==="lower");
 const core=available.filter(x=>x.muscle==="Core");
 const delts=available.filter(x=>x.muscle==="Shoulders"&&["lateral-raise","rear-delt"].includes(x.movement));
 const knee=lower.filter(x=>["Quadriceps","Calves"].includes(x.muscle));
 const posterior=lower.filter(x=>["Hamstrings","Glutes"].includes(x.muscle));
 const middle=lower.length?[...lower,...core]:[...delts,...core];
 const fallback=p.muscles.Back==="priority"&&p.muscles.Chest!=="priority"?pull:push;
 // When the middle day trains delts, allow time before the next direct shoulder session.
 const afterDelts=pool=>lower.length||!delts.length||p.muscles.Shoulders==="priority"
  ?pool:pool.filter(x=>x.muscle!=="Shoulders");
 return [[...push,...knee],afterDelts(pull),middle.length?middle:fallback,afterDelts(push),[...pull,...posterior]];
}

const splitPatterns={
 "Full body":["push","pull","lower","core"],Upper:["push","pull","core"],Lower:["lower","core"],
 Push:["push","core"],Pull:["pull","core"],"Delts & core":["push","pull","core"],Core:["core"],"No eligible exercises":[]
};
const splitChoices={
 auto:"Coach picks", full:"Full body", upperLower:"Upper / lower", ppl:"Push / pull / legs", pushPull:"Upper push / pull"
};
function selectedSplit(p,available){
 const patterns=new Set(available.map(x=>x.pattern)),upper=patterns.has("push")||patterns.has("pull");
 switch(p.splitPreference){
 case "full":return ["Full body"];
 case "upperLower":return p.days.length>=2&&upper&&patterns.has("lower")?["Upper","Lower"]:null;
 case "ppl":return p.days.length>=3&&["push","pull","lower"].every(x=>patterns.has(x))?["Push","Pull","Lower"]:null;
 case "pushPull":return p.days.length>=2&&patterns.has("push")&&patterns.has("pull")?["Push","Pull"]:null;
 default:return null;
 }
}
function coachSplit(p,available=library.filter(x=>eligible(p,x))){
 const count=p.days.length,upper=available.some(x=>["push","pull"].includes(x.pattern)),lower=available.some(x=>x.pattern==="lower");
 if(!available.length)return Array(count).fill("No eligible exercises");
 const chosen=selectedSplit(p,available);
 if(chosen)return Array.from({length:count},(_,i)=>chosen[i%chosen.length]);
 const both=available.some(x=>x.pattern==="push")&&available.some(x=>x.pattern==="pull");
 if(upper&&lower){
  if(count<=3)return Array(count).fill("Full body");
  if(count===6)return ["Push","Pull","Lower","Push","Pull","Lower"].map(x=>both||x==="Lower"?x:"Upper");
  const priority=available.filter(x=>p.muscles[x.muscle]==="priority");
  const extraLower=count===5&&priority.some(x=>x.pattern==="lower")&&!priority.some(x=>["push","pull"].includes(x.pattern));
  const first=extraLower?"Lower":"Upper",second=extraLower?"Upper":"Lower";
  return Array.from({length:count},(_,i)=>i%2?second:first);
 }
 if(upper&&both&&count===5&&available.some(x=>x.muscle==="Chest")&&available.some(x=>x.muscle==="Back")){
  const middle=available.some(x=>x.muscle==="Core"||x.muscle==="Shoulders"&&["lateral-raise","rear-delt"].includes(x.movement))?"Delts & core":p.muscles.Back==="priority"&&p.muscles.Chest!=="priority"?"Pull":"Push";
  return ["Push","Pull",middle,"Push","Pull"];
 }
 if(upper&&both&&count>=4)return Array.from({length:count},(_,i)=>i%2?"Pull":"Push");
 return Array(count).fill(upper?"Upper":lower?"Lower":"Core");
}
function dayTemplate(p,day,layout){
 if(p.legacySetBaseline)return previousPlan(p,day);
 const days=[...new Set(p.days)].sort((a,b)=>(a+6)%7-(b+6)%7),index=days.indexOf(day);
 if(index<0)return [];
 const available=library.filter(x=>eligible(p,x));
 const hasUpper=available.some(x=>["push","pull"].includes(x.pattern));
 const hasLower=available.some(x=>x.pattern==="lower");
 const upper=["push","pull","core"],lower=["lower","core"];
 let split;
 if(hasUpper&&hasLower){
  split=days.map((_,i)=>i%2?lower:upper);
  if(days.length===3)split[2]=[...upper,"lower"];
  if(layout===3&&days.length===1)split[0]=[...upper,"lower"];
 }else if(hasUpper){
  const canPush=available.some(x=>x.pattern==="push"),canPull=available.some(x=>x.pattern==="pull");
  const push=["push","core"],pull=["pull","core"];
  split=days.map((_,i)=>canPush&&canPull?[push,pull,upper,push,pull][i]||upper:upper);
  if(days.length!==5)split=days.map((_,i)=>canPush&&canPull&&days.length===4?(i%2?pull:push):upper);
 }else{
  split=days.map(()=>lower);
 }
 const current=layout===3&&!p.previousSplit;
 if(current)split=coachSplit(p,available).map(label=>splitPatterns[label]);
 const focused=layout===3&&(!current||!hasLower)?fiveDayPools(p,available,days):null;
 const dayPools=focused||split.map(patterns=>available.filter(x=>patterns.includes(x.pattern)));
 const pool=dayPools[index];
 const budget=Math.max(15,Math.min(120,Number(p.minutes)||45)),items=[];
 const exposures=m=>dayPools.flatMap((xs,i)=>xs.some(x=>x.muscle===m)?[i]:[]);
 function add(x){
  if(!x||items.length>=8)return;
  const [min,max]=repRange(p,x),sets=p.muscles[x.muscle]==="maintain"?2:3;
  const item={...x,sets,min,max};
  if(sessionDuration([...items,item]).strength<=budget)items.push(item);
 }
 function candidates(m){
  return pool.filter(x=>x.muscle===m&&!items.some(y=>x.id===y.id)).sort((a,b)=>rank(p,b)-rank(p,a));
 }
 function first(m){
  const choices=candidates(m),exposure=exposures(m).indexOf(index),preferred=choices.find(x=>p.preferred.includes(x.id));
  if(preferred)return preferred;
  if(focused&&index===2&&!hasLower&&m==="Shoulders")return choices.find(x=>x.movement==="lateral-raise")||choices[0];
  if(focused&&index===4&&m==="Hamstrings")return choices.find(x=>x.movement==="knee-flexion")||choices[0];
  const patterns={
   Chest:["horizontal-press","incline-press","incline-press"],
   Back:["horizontal-pull","vertical-pull"],
   Shoulders:["overhead-press","rear-delt","lateral-raise"]
  }[m];
  return (patterns&&choices.find(x=>x.movement===patterns[exposure%patterns.length]))||choices[0];
 }
 const prescribed=mainMuscles.filter(m=>pool.some(x=>x.muscle===m));
 const lowerAssistance=focused&&hasLower&&index!==2?prescribed.filter(m=>["Quadriceps","Hamstrings","Glutes"].includes(m)):[];
 const secondary=m=>lowerAssistance.includes(m)&&p.muscles[m]!=="priority";
 const priority=[...mainMuscles,...accessoryMuscles].filter(m=>p.muscles[m]==="priority");
 for(const m of priority)add(first(m));
 // On a short mixed upper/lower day, share the first slots across the two regions.
 let mainOrder=!focused&&hasUpper&&hasLower&&split[index].includes("lower")&&split[index].includes("push")
  ?["Quadriceps","Chest","Hamstrings","Back","Glutes","Shoulders"].filter(m=>prescribed.includes(m)):prescribed;
 if(current&&hasLower&&hasUpper&&days.length<=3){
  const orders=[["Quadriceps","Chest","Back","Hamstrings","Shoulders","Glutes"],["Back","Hamstrings","Chest","Quadriceps","Glutes","Shoulders"],["Chest","Glutes","Back","Quadriceps","Shoulders","Hamstrings"]];
  mainOrder=orders[index].filter(m=>prescribed.includes(m));
 }
 for(const m of mainOrder)if(!priority.includes(m)&&!secondary(m))add(first(m));

 // Extra primary work earns space before a non-priority accessory.
 const mixedUpperDay=!focused&&!hasLower&&days.length===5&&index===2&&hasUpper;
 const extrasOrder=budget<55&&index>0&&mainOrder.includes("Chest")&&mainOrder.includes("Back")&&exposures("Back").indexOf(index)%2===1
  ?["Back",...mainOrder.filter(m=>m!=="Back")]:mainOrder;
 for(const m of extrasOrder){
  if(!["Chest","Back","Quadriceps","Hamstrings","Glutes"].includes(m)&&!priority.includes(m))continue;
  if(p.muscles[m]==="maintain")continue;
  const exposure=exposures(m).indexOf(index);
  const introductoryDose=p.experience==="new"||p.goal==="fitness";
  if(p.muscles[m]!=="priority"&&(mixedUpperDay||hasLower&&exposure>=2||introductoryDose&&exposure>0))continue;
  const current=items.find(x=>x.muscle===m);
  if(!current)continue;
  const choices=candidates(m),other=choices.filter(x=>x.movement!==current.movement);
  const pattern=m==="Chest"?(focused?(current.movement==="horizontal-press"?"incline-press":"horizontal-press"):(exposure===0?"incline-press":"chest-fly")):m==="Back"?(current.movement==="horizontal-pull"?"vertical-pull":"horizontal-pull"):null;
  const next=other.find(x=>x.movement===pattern)||other[0];
  add(next);
 }

 if(focused){
  // Reserve the second chest/back movement first, then place the smaller leg doses.
  for(const m of lowerAssistance){
   if(!priority.includes(m))add(first(m));
   if(index===0&&p.muscles[m]!=="maintain"&&budget>=55){
    const main=items.find(x=>x.muscle===m);
    if(main)add(candidates(m).find(x=>x.movement!==main.movement));
   }
  }
  if(p.experience!=="new"&&p.goal!=="fitness"&&budget>=55){
   const muscle=index===3?"Chest":index===1?"Back":null;
   if(muscle&&p.muscles[muscle]!=="maintain"&&items.filter(x=>x.muscle===muscle).length===2){
    const movement=muscle==="Chest"?"chest-fly":"lat-isolation";
    add(candidates(muscle).find(x=>x.movement===movement));
   }
  }
 }

 for(const m of accessoryMuscles){
  if(priority.includes(m))continue;
  const positions=exposures(m);
  if(!positions.includes(index))continue;
  if(m==="Forearms"&&positions.length>1&&index!==(positions.length>2?positions[0]:positions.at(-1)))continue;
  if(m==="Core"&&positions.length>3&&![positions[0],positions[2],positions.at(-1)].includes(index))continue;
  if((m==="Biceps"||m==="Triceps")&&positions.length>2&&index!==positions[0]&&index!==positions.at(-1))continue;
  add(first(m));
  if(focused&&index===2&&!hasLower&&m==="Core"&&p.muscles[m]!=="maintain"){
   const firstCore=items.find(x=>x.muscle===m);
   if(firstCore)add(candidates(m).find(x=>x.movement!==firstCore.movement));
  }
 }
 if(focused&&index===2&&!hasLower&&p.muscles.Shoulders!=="maintain"){
  const firstDelt=items.find(x=>x.muscle==="Shoulders");
  if(firstDelt)add(candidates("Shoulders").find(x=>x.movement!==firstDelt.movement));
 }
 // A short mixed session can fit one working set per movement even when
 // three sets of the opening exercise would consume the entire time budget.
 if(current&&!p.previousShortSessions&&budget<=30){
  const patterns=["push","pull","lower"].filter(pattern=>pool.some(x=>x.pattern===pattern));
  if(patterns.length>1&&patterns.some(pattern=>!items.some(x=>x.pattern===pattern))){
   const compact=[],fits=list=>sessionDuration(list).strength<=budget;
   const ordered=[...new Set([...priority,...mainOrder,...accessoryMuscles])].map(first).filter(Boolean);
   for(const pattern of patterns){
    const lift=items.find(x=>x.pattern===pattern)||ordered.find(x=>x.pattern===pattern);
    if(!lift)continue;
    const [min,max]=repRange(p,lift),item={...lift,min,max,sets:1,coverageStarter:true};
    if(fits([...compact,item]))compact.push(item);
   }
   if(compact.length===patterns.length&&items.filter(x=>p.muscles[x.muscle]==="priority").every(x=>compact.some(y=>y.muscle===x.muscle))){
    for(const item of compact){
     const target=p.muscles[item.muscle]==="maintain"?2:3;
     while(item.sets<target&&fits(compact.map(x=>x===item?{...x,sets:x.sets+1}:x)))item.sets++;
     if(item.sets===target)delete item.coverageStarter;
    }
    return orderProgramme(p,compact);
   }
  }
 }
 return orderProgramme(p,items);
}
function varyWeek(p,schedules){
 const planned=schedules.flatMap(row=>row.items),used=new Set(),reserved=new Set(planned.map(x=>x.id));
 if(reserved.size===planned.length)return schedules;
 const equipmentByMuscle=new Map(muscles.map(m=>[m,new Set()]));
 for(const x of planned)equipmentByMuscle.get(x.muscle).add(x.equipment);
 const budget=Math.max(15,Math.min(120,Number(p.minutes)||45));
 const available=library.filter(x=>eligible(p,x));
 return [...schedules].sort((a,b)=>(a.day+6)%7-(b.day+6)%7).map(row=>{
  const items=[...row.items];
  items.forEach((x,i)=>{
   if(!used.has(x.id)){used.add(x.id);return}
   const equipment=equipmentByMuscle.get(x.muscle);
   const choices=available.filter(y=>y.muscle===x.muscle&&y.pattern===x.pattern&&!reserved.has(y.id)&&isolation(y)===isolation(x))
    .sort((a,b)=>Number(b.movement===x.movement)-Number(a.movement===x.movement)
     ||Number(!equipment.has(b.equipment))-Number(!equipment.has(a.equipment))
     ||Number(b.equipment!==x.equipment)-Number(a.equipment!==x.equipment)||rank(p,b)-rank(p,a));
   const replacement=choices.find(y=>{
    const [min,max]=repRange(p,y);
    return sessionDuration(items.map((item,j)=>j===i?{...x,...y,min,max}:item)).strength<=budget;
   });
   if(!replacement)return;
   const [min,max]=repRange(p,replacement);
   items[i]={...x,...replacement,min,max,weeklyTemplateId:x.weeklyTemplateId||x.id};
   equipment.add(replacement.equipment);used.add(replacement.id);reserved.add(replacement.id);
  });
  return {...row,items};
 });
}
function uncoveredWeek(p){
 const schedules=p.days.map(day=>({day,items:dayTemplate(p,day,3)}));
 if(!p.legacySetBaseline){
  // Narrow equipment or muscle selections can leave a split day with no matching work.
  // Move an existing exercise from a fuller day so the weekly dose stays the same.
  for(const empty of schedules.filter(row=>!row.items.length)){
   const donor=schedules.filter(row=>row.items.length>1).sort((a,b)=>b.items.length-a.items.length)[0];
   if(donor)empty.items.push(donor.items.pop());
  }
 }
 return p.legacySetBaseline?schedules:varyWeek(p,schedules);
}
// Coverage is deterministic and bounded by the user's existing time and split.
function coverageRepair(p,schedules){
 if(p.legacySetBaseline||!schedules.length)return schedules;
 const rows=schedules.map(r=>({...r,items:r.items.slice()}));
 const all=()=>rows.flatMap(r=>r.items),direct=m=>all().filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0);
 const equivalent=m=>all().reduce((n,x)=>n+(x.muscle===m?x.sets:secondary(x).includes(m)?x.sets*.5:0),0);
 const initial=Object.fromEntries(muscles.map(m=>[m,direct(m)])),minutes=Math.max(15,Math.min(120,Number(p.minutes)||45));
 const protectedLift=x=>p.preferred.includes(x.id)||p.muscles[x.muscle]==="priority";
 const allowed=(r,x)=>x.muscle==="Core"||r.items.some(y=>y.pattern===x.pattern)||!r.items.length;
 const make=(x,sets)=>{const [min,max]=repRange(p,x);return {...x,sets,min,max,coverageStarter:sets<3&&p.muscles[x.muscle]!=="maintain",coverageRepair:true}};
 const fitting=items=>items.length<=8&&sessionDuration(items).strength<=minutes;
 const floor=m=>["Chest","Back"].includes(m)&&initial[m]>=12?12:mainMuscles.includes(m)?Math.min(6,initial[m]):Math.min(3,initial[m]);
 const missing=muscles.filter(m=>["develop","priority","maintain"].includes(p.muscles[m])&&direct(m)===0&&equivalent(m)<(p.muscles[m]==="maintain"?3:6));
 missing.sort((a,b)=>Number(p.muscles[b]==="priority")-Number(p.muscles[a]==="priority")||equivalent(a)-equivalent(b));
 for(const m of missing){
  const size=p.muscles[m]==="maintain"?2:3;
  const pool=library.filter(x=>x.muscle===m&&eligible(p,x)&&!all().some(y=>y.id===x.id)).sort((a,b)=>rank(p,b)-rank(p,a));
  if(!pool.length)continue;
  let placed=false;
  const ordered=rows.slice().sort((a,b)=>sessionDuration(a.items).strength-sessionDuration(b.items).strength||(a.day+6)%7-(b.day+6)%7);
  for(const r of ordered){
   const item=pool.map(x=>make(x,size)).find(x=>allowed(r,x)&&fitting([...r.items,x]));
   if(item){r.items.push(item);placed=true;break}
  }
  if(placed)continue;
  const donors=ordered.flatMap(r=>r.items.map((x,i)=>({r,x,i}))).filter(({r,x})=>
   !protectedLift(x)&&!x.coverageRepair&&x.muscle!==m&&direct(x.muscle)-x.sets>=floor(x.muscle)&&
   (!mainMuscles.includes(x.muscle)||r.items.some(y=>y!==x&&y.muscle===x.muscle))&&
   (!isMainLift(x)||all().some(y=>y!==x&&y.muscle===x.muscle&&y.movement===x.movement))
  ).sort((a,b)=>Number(isolation(b.x))-Number(isolation(a.x))||direct(b.x.muscle)-direct(a.x.muscle)||Number(b.x.rest)-Number(a.x.rest));
  for(const {r,x,i} of donors){
   const item=pool.map(y=>make(y,Math.min(size,x.sets))).find(y=>allowed(r,y)&&fitting(r.items.map((v,j)=>j===i?y:v)));
   if(item){r.items[i]=item;placed=true;break}
  }
  if(placed)continue;
  // Use a small starting dose if a full three-set block will not fit.
  for(let sets=size-1;sets>=1&&!placed;sets--)for(const r of ordered){
   const item=pool.map(x=>make(x,sets)).find(x=>allowed(r,x)&&fitting([...r.items,x]));
   if(item){r.items.push(item);placed=true;break}
  }
  // If a selected muscle has zero estimated stimulus, trade one or two
  // surplus working sets rather than leaving it completely untrained.
  if(!placed&&equivalent(m)===0){
   for(const r of ordered){
    if(r.items.length>=8)continue;
    const donors=r.items.map((x,i)=>({x,i})).filter(({x})=>!protectedLift(x)&&!x.coverageRepair&&x.sets>1&&direct(x.muscle)>floor(x.muscle)).sort((a,b)=>direct(b.x.muscle)-direct(a.x.muscle)||Number(isolation(b.x))-Number(isolation(a.x)));
    for(const {x,i} of donors){
     for(let cut=1;cut<=Math.min(2,x.sets-1,direct(x.muscle)-floor(x.muscle))&&!placed;cut++){
      const reduced=r.items.map((v,j)=>j===i?{...v,sets:v.sets-cut,coverageTradeoff:true}:v);
      const item=pool.map(y=>make(y,cut)).find(y=>allowed(r,y)&&fitting([...reduced,y]));
      if(item){r.items=[...reduced,item];placed=true}
     }
     if(placed)break;
    }
    if(placed)break;
   }
  }
 }
 // Spread repeat work across matching days while retaining each muscle's training frequency.
 if(p.days.length===5){
  const days=[...p.days].sort((a,b)=>(a+6)%7-(b+6)%7),labels=coachSplit(p);
  const totals=rows.map(r=>r.items.reduce((n,x)=>n+x.sets,0));
  for(const [i,source] of rows.entries()){
   for(const [j,dest] of rows.entries()){
    if(labels[days.indexOf(source.day)]!==labels[days.indexOf(dest.day)])continue;
    while(totals[i]-totals[j]>3){
     const index=source.items.findLastIndex(x=>x.sets<totals[i]-totals[j]&&
      source.items.some(y=>x!==y&&y.muscle===x.muscle)&&dest.items.some(y=>y.muscle===x.muscle)&&
      !dest.items.some(y=>y.movement===x.movement&&y.muscle===x.muscle)&&fitting([...dest.items,x]));
     if(index<0)break;
     const [move]=source.items.splice(index,1);dest.items.push(move);
     totals[i]-=move.sets;totals[j]+=move.sets;
    }
   }
  }
 }
 return rows.map(r=>({...r,items:orderProgramme(p,r.items)}));
}
function fitWeightsTime(p,rows,pools,previousLayout=false){
 const budget=Number(p.minutes),aim=budget-Math.min(4,Math.floor(budget*.05));
 const used=new Set(rows.flatMap(row=>row.items.map(x=>x.id)));
 const supplemental=new Set();
 const weekly=Object.fromEntries(muscles.map(m=>[m,0]));
 for(const {items} of rows)for(const x of items)weekly[x.muscle]+=x.sets;
 const upperOnlyFive=p.days.length===5&&!library.some(x=>x.pattern==="lower"&&eligible(p,x));
 const pending=rows.map((r,i)=>({r,pool:pools[i].filter(x=>["develop","priority"].includes(p.muscles[x.muscle])),time:sessionDuration(r.items).strength})).filter(v=>v.time&&v.time<aim);
 while(pending.length){
  pending.sort((a,b)=>a.time-b.time);
  const day=pending[0],items=day.r.items;
  const moves=new Set(items.map(x=>x.movement)),local=m=>items.filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0);
  const singleMuscle=new Set(day.pool.map(x=>x.muscle)).size===1;
  const limit=m=>p.muscles[m]==="priority"?20:m==="Forearms"?3:upperOnlyFive&&["Chest","Back"].includes(m)?15:mainMuscles.includes(m)?18:12;
  const candidates=items.length<10?day.pool.filter(x=>!used.has(x.id)&&!moves.has(x.movement)&&local(x.muscle)<(singleMuscle?4:7)&&weekly[x.muscle]+3<=limit(x.muscle))
   .sort((a,b)=>local(a.muscle)-local(b.muscle)||weekly[a.muscle]-weekly[b.muscle]||rank(p,b)-rank(p,a)):[];
  let placed=false;
  for(const x of candidates){
   const [min,max]=repRange(p,x),item={...x,min,max,sets:3};
   const time=sessionDuration([...items,item]).strength;
   if(time>budget)continue;
   items.push(item);used.add(x.id);supplemental.add(x.id);weekly[x.muscle]+=item.sets;day.time=time;placed=true;break;
  }
  if(!placed&&!singleMuscle){
   const options=items.filter(x=>!isMainLift(x)&&!x.coverageStarter&&x.sets===3&&day.pool.some(y=>y.id===x.id)&&weekly[x.muscle]<limit(x.muscle)&&local(x.muscle)<9)
    .sort((a,b)=>weekly[a.muscle]-weekly[b.muscle]);
   for(const x of options){
    const time=sessionDuration(items.map(y=>y===x?{...y,sets:4}:y)).strength;
    if(time>budget)continue;
    x.sets=4;x.timeTargetSet=true;day.time=time;weekly[x.muscle]++;placed=true;break;
   }
  }
  if(!placed||day.time>=aim)pending.shift();
 }
 // Once weekly limits bind, share compatible supplemental work between days.
 let moved;
 do{
  moved=false;
  const byTime=rows.map((row,i)=>({row,pool:pools[i],time:sessionDuration(row.items).strength})).sort((a,b)=>a.time-b.time);
  for(const dest of byTime){
   if(dest.time>=aim||!dest.row.items.length||dest.row.items.length>=10)continue;
   for(const source of byTime.slice().reverse()){
    if(source.time-dest.time<6)break;
    const j=source.row.items.findIndex(x=>supplemental.has(x.id)&&dest.pool.some(y=>y.id===x.id)&&
     !dest.row.items.some(y=>y.movement===x.movement)&&dest.row.items.filter(y=>y.muscle===x.muscle).reduce((n,y)=>n+y.sets,0)+x.sets<=9&&
     sessionDuration([...dest.row.items,x]).strength<source.time&&sessionDuration(source.row.items.filter(y=>y!==x)).strength>dest.time);
    if(j<0)continue;
    dest.row.items.push(source.row.items.splice(j,1)[0]);moved=true;break;
   }
   if(moved)break;
  }
 }while(moved);
 for(const r of rows){
  r.items=orderProgramme(p,r.items);
  for(const x of r.items){
   if(sessionDuration(r.items).strength>=aim)break;
   if(!isMainLift(x)||x.sets<2||x.rest>=180)continue;
   const rest=Math.min(180,x.rest+30);
   if(sessionDuration(r.items.map(y=>y===x?{...y,rest}:y)).strength>budget)continue;
   x.rest=rest;x.plannedRest=true;
  }
 }
 return previousLayout?rows:balanceWeightsWeek(p,rows,pools,used,upperOnlyFive,budget);
}
function balanceWeightsWeek(p,rows,pools,used,upperOnlyFive,budget){
 const aim=budget-1;
 const duration=items=>sessionDuration(items).strength;
 if(rows.every(r=>duration(r.items)>=budget-5))return rows;
 const allowed=pools.map(pool=>{
  const delts=upperOnlyFive&&pool.some(x=>x.muscle==="Shoulders")&&pool.every(x=>["Core","Shoulders"].includes(x.muscle));
  return delts?[...pool,...library.filter(x=>["Biceps","Triceps","Forearms"].includes(x.muscle)&&eligible(p,x))]:pool;
 });
 // Move an accessory to a compatible shorter day only when both sessions improve in balance.
 let shifted;
 do{
  shifted=false;
  const byTime=rows.map((row,i)=>({row,pool:allowed[i],time:duration(row.items)})).sort((a,b)=>a.time-b.time);
  for(const dest of byTime){
   if(!dest.time||dest.time>=aim||dest.row.items.length>=8)continue;
   for(const source of byTime.slice().reverse()){
    if(source.time-dest.time<6)break;
    const i=source.row.items.findIndex(x=>!isMainLift(x)&&!p.preferred.includes(x.id)&&
     !["Chest","Back"].includes(x.muscle)&&dest.pool.some(y=>y.id===x.id)&&
     !dest.row.items.some(y=>y.movement===x.movement)&&
     duration([...dest.row.items,x])<source.time&&duration(source.row.items.filter(y=>y!==x))>dest.time);
    if(i<0)continue;
    dest.row.items.push(source.row.items.splice(i,1)[0]);shifted=true;break;
   }
   if(shifted)break;
  }
 }while(shifted);
 for(const [rowIndex,row] of rows.entries()){
  const items=row.items=orderProgramme(p,row.items);
  // Give each new loaded muscle a light rehearsal, with two ramp sets on the first main lift.
  const warmed=new Set();let ramps=0;
  for(const x of items){
   if(duration(items)>=aim||ramps>=4)break;
   const rehearsal=isMainLift(x)?x.movement:x.muscle;
   if(x.equipment==="Bodyweight"||warmed.has(rehearsal))continue;
   warmed.add(rehearsal);
   const count=!ramps&&isMainLift(x)?2:1;
   for(let n=0;n<count&&ramps<4;n++){
    const rampSets=(x.rampSets||0)+1;
    if(duration(items.map(y=>y===x?{...x,rampSets}:y))>budget)break;
    x.rampSets=rampSets;ramps++;
   }
  }
  for(const x of items){
   if(duration(items)>=aim)break;
   const rest=Math.max(x.rest,isMainLift(x)||x.rest>=150?180:120);
   if(rest===x.rest||duration(items.map(y=>y===x?{...x,rest}:y))>budget)continue;
   x.rest=rest;x.plannedRest=true;
  }
  // Use a compatible single-side variation when extra time is available. Keep the weekly set dose.
  for(const [i,x] of items.entries()){
   if(duration(items)>=aim)break;
   if(p.preferred.includes(x.id)||x.eachSide||x.coverageTradeoff)continue;
   const candidates=allowed[rowIndex].filter(y=>y.muscle===x.muscle&&y.movement===x.movement&&
    (y.id===x.id||!isMainLift(x)&&!used.has(y.id))&&singleSide(y)&&(x.equipment!=="Dumbbells"||y.equipment===x.equipment))
    .sort((a,b)=>Number(b.id===x.id)-Number(a.id===x.id)||Number(b.equipment===x.equipment)-Number(a.equipment===x.equipment));
   const y=candidates.find(y=>duration(items.map(v=>v===x?{...x,...y,rest:x.rest,eachSide:true}:v))<=budget);
   if(!y)continue;
   used.add(y.id);items[i]={...x,...y,rest:x.rest,eachSide:true};
  }
 }
 return rows;
}
function weeklyPlan(p){
 if(p.coverageLegacy||p.legacySetBaseline)return uncoveredWeek(p);
 const rows=coverageRepair(p,uncoveredWeek(p));
 if(p.previousTimePlan||p.previousShortSessions||p.previousSplit)return rows;
 const available=library.filter(x=>eligible(p,x)),days=[...p.days].sort((a,b)=>(a+6)%7-(b+6)%7),labels=coachSplit(p,available);
 const focused=!available.some(x=>x.pattern==="lower")&&fiveDayPools(p,available,days);
 const pools=rows.map(r=>focused?focused[days.indexOf(r.day)]:available.filter(x=>splitPatterns[labels[days.indexOf(r.day)]].includes(x.pattern)));
 return fitWeightsTime(p,rows,pools);
}
function coverageReport(p,rows=weeklyPlan(p)){
 const all=rows.flatMap(r=>r.items);
 return muscles.map(m=>{
  const direct=all.filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0);
  const equivalent=direct+all.filter(x=>secondary(x).includes(m)).reduce((n,x)=>n+x.sets*.5,0);
  const mode=p.muscles[m],available=library.some(x=>x.muscle===m&&eligible(p,x));
  const status=mode==="exclude"?"excluded":direct>0?"direct":equivalent>0?"indirect":"uncovered";
  return {muscle:m,mode,direct,equivalent,status,reason:status==="uncovered"?(available?"Current session time and split cannot fit direct work without displacing protected training. Review priorities or available time.":"No eligible exercise with current equipment and exclusions."):status==="indirect"?"Estimated assisting-muscle work; no dedicated exercise in the current plan.":""};
 });
}
function plan(p,day,layout=3){
 if(layout!==3||p.legacySetBaseline)return dayTemplate(p,day,layout);
 return weeklyPlan(p).find(row=>row.day===day)?.items||[];
}
function target(x,history,recovery="good"){
 let all=history.filter(h=>h.id===x.id),clear=-1;for(let i=0;i<all.length;i++)if(all[i].cleared)clear=i;
 let records=all.slice(clear+1).filter(h=>(x.support||(!h.support&&!h.adapted))&&h.sets.some(s=>s.done&&!s.warm)).slice(-5),last=records.at(-1),pain=all.at(-1)?.pain;
 if(pain)return {weight:null,note:"Pain previously reported. Avoid this movement until safe to resume.",status:"pain"};
 if(!last){const reserve=x.rir||2;return {weight:null,note:"Choose a manageable load leaving "+reserve+(reserve>=4?"+":"–"+(reserve+1))+" repetitions in reserve.",status:"baseline"};}
 let work=last.sets.filter(s=>s.done&&!s.warm),w=Number(work[0].weight),same=work.every(s=>Number(s.weight)===w),count=Math.max(1,Number(x.sets)||2),known=s=>s.rir!==""&&s.rir!=null&&Number.isFinite(Number(s.rir));
 if(recovery==="poor")return {weight:w,note:"Poor recovery: keep effort easy; reduce sets or rest.",status:"recovery"};
 if(same&&work.length>=count&&work.every(s=>Number(s.reps)>=x.max&&known(s)&&Number(s.rir)>=Math.max(1,Number(x.rir)||2)))return {weight:w,note:w>0?"Targets reached with reserve. Try the smallest available increase (around 2–5%) if technique remains good.":"Targets reached with reserve. Consider a harder variation or modest resistance.",status:"progress"};
 if(work.length>=2&&work.every(s=>Number(s.reps)<x.min&&known(s)&&Number(s.rir)<=1))return {weight:w,note:"Below target at high effort. Consider reducing resistance by 5–10% next session.",status:"reduce"};
 let comparable= [...new Map(records.map(h=>[h.date,h])).values()].map(h=>h.sets.filter(s=>s.done&&!s.warm).slice(0,count)).filter(a=>a.length===count&&a.every(s=>Number(s.weight)===w&&known(s))&&work.length>=count&&work.slice(0,count).every((s,i)=>known(s)&&Math.abs(Number(s.rir)-Number(a[i].rir))<=1)).map(a=>a.reduce((t,s)=>t+Number(s.reps),0));
 if(comparable.length>=3&&comparable.at(-1)<comparable.at(-2)&&comparable.at(-2)<comparable.at(-3))return {weight:w,note:"Repeated decline at comparable load. Review sleep and workload; consider a lighter session.",status:"decline"};
 if(comparable.length>=3&&comparable.slice(-3).every(v=>v===comparable.at(-1)))return {weight:w,note:"Stable performance over three comparable sessions. Check effort and rest before changing the programme.",status:"plateau"};
 return {weight:w,note:"Match or improve repetitions with controlled effort; no forced increase.",status:"maintain"};
}
const alternatives=(p,x)=>library.filter(y=>y.id!==x.id&&y.muscle===x.muscle&&eligible(p,y)).sort((a,b)=>(Number(b.movement===x.movement)-Number(a.movement===x.movement))*200+rank(p,b)-rank(p,a));
const totals=(sets,x)=>sets.filter(s=>s.done&&!s.warm).reduce((a,s)=>({sets:a.sets+1,reps:a.reps+Number(s.reps),volume:a.volume+(loadMode(x)==="assistance"?0:Number(s.weight)*Number(s.reps))}),{sets:0,reps:0,volume:0});
function recordTotals(records){
 return records.reduce((a,r)=>{
  const t=totals(r.sets||[],library.find(x=>x.id===r.id));
  return {sets:a.sets+t.sets,reps:a.reps+t.reps,volume:a.volume+t.volume};
 },{sets:0,reps:0,volume:0});
}
function shoulderCoverage(records){
 const counts={Front:{direct:0,assisting:0},Side:{direct:0,assisting:0},Rear:{direct:0,assisting:0}};
 for(const row of records){
  const x=library.find(v=>v.id===row.id);if(!x)continue;
  const sets=workSets(row).length;
  if(x.muscle==="Shoulders"){
   const area=x.movement==="rear-delt"?"Rear":x.movement==="lateral-raise"||/upright row|scaption/i.test(x.name)?"Side":"Front";
   counts[area].direct+=sets;
  }else if(["horizontal-press","incline-press","decline-press","triceps-press"].includes(x.movement))counts.Front.assisting+=sets;
  else if(x.movement==="horizontal-pull")counts.Rear.assisting+=sets;
 }
 return counts;
}
const cardioModes=[
{type:"Exercise bike",low:true,setting:"Light resistance; comfortable cadence."},
{type:"Incline treadmill",low:true,setting:"Comfortable walking pace; gentle incline."},
{type:"Cross trainer",low:true,setting:"Light resistance; steady rhythm."},
{type:"Rowing",low:false,setting:"Easy stroke rate; controlled technique."},
{type:"Stair climber",low:false,setting:"Low step rate; steady effort."},
{type:"Treadmill running",low:false,setting:"Conversational jog; walk breaks if needed."},
{type:"Outdoor walking",low:true,setting:"Comfortable pace."},
{type:"Swimming",low:false,setting:"Easy lengths with rests as needed."}];
const defaultCardioModes=cardioModes.filter(x=>!["Treadmill running","Swimming"].includes(x.type)).map(x=>x.type);

const cardioFormats={recovery:"Recovery movement",steady:"Steady aerobic",interval:"Controlled intervals",hiit:"HIIT"};
const intervalTypes=["Exercise bike","Cross trainer"];
function cardioBaseline(history=[],date){
 const prior=history.filter(h=>typeof h.date==="string"&&h.date<date&&Number(h.minutes)>0).sort((a,b)=>a.date.localeCompare(b.date));
 const first=prior[0]?.date,elapsed=first?Math.max(0,Math.floor((Date.parse(date)-Date.parse(first))/86400000)):0;
 const recent=prior.filter(h=>h.date>=shiftDate(date,-28)),good=h=>["easy","moderate"].includes(h.effort)&&h.reviewCapacity!=="less"&&Number(h.minutes)>=10&&(!h.format||["recovery","steady"].includes(h.format));
 const days=new Set(recent.filter(good).map(h=>h.date)).size;
 return {elapsed,days,learning:elapsed<knowledge.cardio.baselineDays||days<knowledge.cardio.baselineSessions};
}
function cardioRecoveryGuard(check={},type=null,forecast=false){
 if(forecast)return {allowed:true,note:""};
 if(readiness(check).level==="rest")return {allowed:false,note:"Rest recommended today. No cardio prescribed while unwell or extremely sore."};
 const lower=["Quadriceps","Hamstrings","Glutes","Calves"];
 const upper=["Chest","Back","Shoulders","Biceps","Triceps","Forearms"];
 const loaded=type==="Rowing"?[...lower,...upper,"Core"]:type==="Swimming"?[...lower,...upper,"Core"]:type==="Cross trainer"?[...lower,"Shoulders","Triceps","Back"]:type==="Other"?[...lower,...upper,"Core"]:lower;
 const sore=loaded.filter(m=>sorenessRating(check,m)>=7||Number.isInteger(check?.muscleSoreness?.[m])&&check.muscleSoreness[m]>=7&&check.muscleSoreness[m]<=10);
 return sore.length?{allowed:false,note:"No prescribed "+(type||"cardio")+" today: severe soreness in "+sore.join(", ")+". Reassess recovery; do not force the session."}:{allowed:true,note:""};
}
function cardio(p,recovery,history=[],day=1,lower=false,ctx={}){
 if(missedTrainingDay(ctx.weekSchedule,ctx.planDate||ctx.date))return missedDayCardio();
 const clearance=cardioRecoveryGuard(ctx.check||{},null,ctx.forecast);
 if(!clearance.allowed)return {type:null,minutes:0,effort:"easy",setting:"",note:clearance.note};
 if(p.cardioMode==="custom"){
  const choices=Array.isArray(p.customCardio)?p.customCardio:[],x=choices.find(x=>cardioModes.some(m=>m.type===x.type)&&Number.isInteger(x.minutes)&&x.minutes>=1&&x.minutes<=120&&cardioRecoveryGuard(ctx.check||{},x.type,ctx.forecast).allowed);
  const easy=!ctx.forecast&&(recovery==="poor"||readiness(ctx.check||{}).level!=="normal"||sorenessPeak(ctx.check)>=4);
  return x?{type:x.type,minutes:x.minutes,format:easy?"recovery":"steady",effort:easy?"easy":"moderate",setting:easy?"Keep the session very easy; stop sooner if recovery requires it.":"Choose your own pace, speed and resistance.",note:easy?"Your saved duration remains the target, but poor recovery takes priority.":"Your saved custom cardio.",custom:true}:{type:null,minutes:0,effort:"easy",setting:"",note:choices.length?"No saved custom cardio suits today's recovery. Rest or choose another suitable activity.":"Choose your custom cardio in Programme setup."};
 }
 const available=Array.isArray(p.cardioEquipment)?p.cardioEquipment:defaultCardioModes;
 const target=Math.max(0,Math.min(120,Math.floor(Number(p.cardio)||0))),date=ctx.date;
 if(p.cardioMode==="on-day"){
  if(!target)return {type:null,minutes:0,note:"Cardio disabled."};
  if(!ctx.forecast&&readiness(ctx.check||{}).level==="rest")return {type:null,minutes:0,note:"Rest recommended today."};
  return {type:null,minutes:target,onDay:true,note:"Choose your activity when you’re ready."};
 }
 const all=Array.isArray(ctx.allHistory)?ctx.allHistory:history;
 const phase=cardioBaseline(all,date);
 const check=ctx.check||{},recent=all.filter(h=>!date||h.date<date).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const last=recent.at(-1),yesterday=date?shiftDate(date,-1):null;
 const recentHard=recent.some(h=>h.date>=shiftDate(date||"2000-01-01",-2)&&(h.effort==="hard"||h.reviewCapacity==="less"||h.format==="hiit"));
 const recentExhausted=(ctx.sessions||[]).some(s=>s.date>=shiftDate(date||"2000-01-01",-2)&&s.date<date&&(s.review?.feeling==="exhausted"||s.review?.cardioCapacity==="less"));
 const severeLower=["Quadriceps","Hamstrings","Glutes","Calves"].some(m=>sorenessRating(check,m)>=7),extreme=sorenessPeak(check)>=9;
 if(!ctx.forecast&&(extreme||severeLower))return {type:null,minutes:0,effort:"easy",setting:"",note:"Rest from prescribed cardio because of severe muscle soreness."};
 const poor=(!ctx.forecast&&sorenessPeak(check)>=4)||recovery==="poor"||check.ill||check.manualPoor||check.fatigue==="high"||check.soreness==="high"||check.workload==="heavy";
 const manual=p.work==="manual"&&check.workload!=="light";
 const easy=poor||lower||manual||check.coachCardioEasy||recentExhausted||recentHard||ctx.forecast&&p.work==="manual";
 let pool=cardioModes.filter(x=>available.includes(x.type)&&cardioRecoveryGuard(check,x.type,ctx.forecast).allowed&&(!easy||x.low)&&(p.experience!=="new"||x.type!=="Treadmill running"));
 if(check.ill||!pool.length||target===0)return {type:null,minutes:0,effort:"easy",setting:"",note:check.ill?"Rest while unwell.":target===0?"Cardio disabled.":"No suitable cardio available for current recovery. Rest or adjust settings."};
 const local=history.filter(h=>!date||h.date<date).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const start=(day+6)%7,last4=local.slice(-4),score=x=>(x.type===local.at(-1)?.type?14:0)+last4.filter(h=>h.type===x.type).length*3+(cardioModes.indexOf(x)-start+cardioModes.length)%cardioModes.length;
 pool.sort((a,b)=>score(a)-score(b));let x=pool[0];
 const normalCheck=!!date&&!ctx.forecast&&check.date===date&&check.level==="normal"&&check.sleep!==""&&check.sleep!=null&&Number(check.sleep)>=7&&check.fatigue==="low"&&check.soreness==="low"&&["light","normal"].includes(check.workload)&&!check.ill;
 const strength=!!ctx.strength||(ctx.sessions||[]).some(s=>s.date===date&&s.sets>0);
 const recentStrength=(ctx.sessions||[]).some(s=>s.date===yesterday&&s.sets>0&&(s.review?.effort==="hard"||s.review?.feeling==="exhausted"));
 const recentPoor=(ctx.checks||[]).some(q=>q.date>=shiftDate(date||"2000-01-01",-3)&&q.date<=date&&q.level!=="normal");
 const trainedOn=t=>new Set(local.filter(h=>h.type===t&&h.date>=shiftDate(date||"2000-01-01",-28)&&Number(h.minutes)>=15&&["easy","moderate"].includes(h.effort)&&h.reviewCapacity!=="less").map(h=>h.date)).size;
 const possible=pool.filter(m=>intervalTypes.includes(m.type)&&trainedOn(m.type)>=3);
 const intervalRecent=recent.some(h=>h.date>=shiftDate(date||"2000-01-01",-6)&&["interval","hiit"].includes(h.format));
 const hardRecent=recent.some(h=>h.date>=shiftDate(date||"2000-01-01",-6)&&(h.effort==="hard"||h.reviewCapacity==="less"));
 const eligibleIntervals=!phase.learning&&!easy&&!strength&&!recentStrength&&!recentPoor&&normalCheck&&!intervalRecent&&!hardRecent&&possible.length>0&&target>=18&&["fitness","balanced"].includes(p.goal);
 if(eligibleIntervals){
  x=possible[0];
  const rehearsed=new Set(local.filter(h=>h.type===x.type&&h.format==="interval"&&h.date>=shiftDate(date,-42)&&h.reviewCapacity!=="less"&&h.effort!=="hard"&&Number(h.minutes)>=18).map(h=>h.date)).size;
  const hiit=ctx.allowHIIT===true&&p.experience==="experienced"&&phase.elapsed>=21&&rehearsed>=2&&!recent.some(h=>h.format==="hiit"&&h.date>=shiftDate(date,-6));
  const steady=hiit?0:Math.max(0,target-18);const intervals={warmup:5,rounds:4,work:hiit?30:60,recover:hiit?90:60,cooldown:5,steady};
  return {type:x.type,format:hiit?"hiit":"interval",minutes:18+steady,effort:hiit?"hard":"moderate",setting:hiit?"Vigorous but controlled work (about 7–8/10); never all-out.":"Brisk work (about 5–6/10); keep technique controlled.",note:hiit?"Fitness goal and logged recovery support a short vigorous session. Stop if unwell, or choose steady cardio.":"Introduce intervals gradually. Return to an easy pace if breathing or effort feels excessive.",intervals};
 }
 const modeHistory=local.filter(h=>h.type===x.type&&Number(h.minutes)>0&&(!h.format||["recovery","steady"].includes(h.format))).slice(-3),prev=modeHistory.at(-1);
 const hard=(prev?.date>=shiftDate(date||"2000-01-01",-7)&&(prev.effort==="hard"||prev.reviewCapacity==="less"))||last?.reviewCapacity==="less"&&last.date>=shiftDate(date||"2000-01-01",-2);
 // A normal session aims for the configured target, not the previous short prescription.
 // Lower the intensity before reducing duration; shorten when recovery/tolerance warrants it.
 let duration=target;
 const recentSteady=modeHistory.filter(h=>h.date>=shiftDate(date||"2000-01-01",-28));
 const comfortable=recentSteady.length===3&&new Set(recentSteady.map(h=>h.date)).size===3&&recentSteady.every(h=>["easy","moderate"].includes(h.effort)&&h.reviewCapacity==="more"&&Number(h.minutes)>=target);
 const trend=date?cardioTrend(local,x.type,date,ctx.gymId||local.at(-1)?.gymId||"main"):null;
 if(!phase.learning&&!easy&&!hard&&normalCheck&&comfortable&&target>=30&&p.goal==="fitness"&&trend?.status!=="improving"&&trend?.status!=="caution"){
  const lowest=Math.min(...recentSteady.map(h=>Number(h.minutes)));
  duration=Math.min(120,target+15,Math.max(target,lowest)+5);
 }
 // Ordinary fatigue changes effort, not the target duration. Only actual poor tolerance can shorten an established session.
 const poorTolerance=recent.some(h=>h.date>=shiftDate(date||"2000-01-01",-7)&&h.reviewCapacity==="less");
 if(!phase.learning&&poorTolerance&&(hard||recentExhausted))duration=Math.max(1,Math.floor(target*.8));
 if(check.ill)duration=0;
 const format=easy?"recovery":"steady";
 return {type:x.type,format,minutes:Math.max(1,Math.round(duration)),effort:easy?"easy":"moderate",setting:easy?"Very easy pace; full sentences should be comfortable. "+x.setting:"Conversational pace; controlled breathing. "+x.setting,note:duration<target?"Recent recorded difficulty supports a shorter session. Stop if needed.":poor?"Aim for your usual duration at a very easy pace, with breaks or an earlier finish if needed.":phase.learning?"Baseline phase: aim for your normal cardio time at a comfortable effort, with breaks or an earlier finish if needed. No intervals yet.":easy?"Keep the usual duration at an easy effort to support recovery. Stop sooner if needed.":duration>target?"Recent comfortable sessions support a small duration increase. Keep conversational effort.":trend?.status==="improving"?"Your comparable cardio is improving. Keep the normal duration; progress intensity gradually only when comfortable.":"Steady aerobic work at your usual target; stop sooner if needed."};
}

// Conservative coaching estimates: secondary sets count as half a direct set,
// not a physiological measurement. See Pelland et al., PMID 41343037.
function secondary(x){
 const m=x.movement||movement(x);
 const map={"horizontal-press":["Triceps","Shoulders"],"incline-press":["Triceps","Shoulders"],"decline-press":["Triceps","Shoulders"],"overhead-press":["Triceps"],"horizontal-pull":["Biceps","Forearms","Shoulders"],"vertical-pull":["Biceps","Forearms"],"triceps-press":["Chest","Shoulders"],"knee-dominant":["Glutes"],"single-leg":["Glutes"],"hip-hinge":["Glutes","Hamstrings"],"hip-extension":["Hamstrings"],"neutral-curl":["Forearms"],"curl":["Forearms"]};
 return (map[m]||[]).filter(v=>v!==x.muscle);
}
function muscleLoad(history){
 const out=Object.fromEntries(muscles.map(m=>[m,{direct:0,indirect:0,equivalent:0}]));
 for(const h of history){const x=library.find(v=>v.id===h.id);if(!x)continue;const n=totals(h.sets||[]).sets;out[x.muscle].direct+=n;for(const m of secondary(x))if(out[m])out[m].indirect+=n}
 for(const m of muscles)out[m].equivalent=out[m].direct+out[m].indirect*.5;
 return out;
}
function validSorenessRatings(v){return !!v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===muscles.length&&muscles.every(m=>Number.isInteger(v[m])&&v[m]>=0&&v[m]<=10)}
function sorenessRating(check,m){return validSorenessRatings(check?.muscleSoreness)?check.muscleSoreness[m]:0}
function sorenessPeak(check){return validSorenessRatings(check?.muscleSoreness)?Math.max(...Object.values(check.muscleSoreness)):0}
function exerciseSoreness(x,check){return Math.max(sorenessRating(check,x.muscle),...secondary(x).map(m=>sorenessRating(check,m)))}
// Conservative app policy, not a measured recovery percentage. Keep exercise identity.
function sorenessPrescription(x,check,originalSets=x.sets){
 const score=exerciseSoreness(x,check);
 if(check?.forecast||score<4||score>=7)return x;
 if(x.sorenessAdjusted)return x.rir>=5?x:{...x,rir:5};
 return {...x,sets:Math.min(Math.max(1,Number(x.sets)||1),Math.max(1,Math.ceil(Math.min(15,Math.max(1,Number(x.sorenessBaseSets??originalSets)||1))*.5))),sorenessBaseSets:Math.min(15,Math.max(1,Number(x.sorenessBaseSets??originalSets)||1)),rir:Math.max(5,x.rir||0),adapted:true,sorenessAdjusted:true,recoveryReason:"Soreness "+score+"/10 in a working muscle: keep this exercise, use about 60% of your usual recorded load and about half the usual sets (rounded up). Leave at least five good reps in reserve; skip if uncomfortable."};
}
function readiness(check={},recent=[]){
 const sleep=check.sleep===""||check.sleep==null?null:Number(check.sleep);
 const tired=check.fatigue==="high",work=check.workload==="heavy";
 // Detailed soreness is local. Widespread soreness is a systemic flag.
 const ratings=validSorenessRatings(check.muscleSoreness)?Object.values(check.muscleSoreness):null;
 const sore=ratings?ratings.filter(v=>v>=7).length>=4||ratings.filter(v=>v>=4).length>=6:check.soreness==="high";
 let flags=[];
 if(sleep!==null&&sleep<6)flags.push("Short sleep");
 if(tired)flags.push("High fatigue");
 if(sore)flags.push("High soreness");
 if(work)flags.push("Heavy workday");
 if(sorenessPeak(check)>=9)return {level:"rest",flags:["Extreme muscle soreness"],factor:0,note:"Rest today. Extreme or unusual soreness warrants assessment; seek medical advice if severe or worsening."};
 if(check.ill) return {level:"rest",flags:["Illness / feeling unwell"],factor:0,note:"Rest today. Resume when recovered; seek advice if symptoms are concerning."};
 let repeated=recent.slice(-3).filter(x=>x.level==="reduced"||x.level==="rest").length>=2;
 if(check.manualPoor||tired||sore||flags.length>=2||repeated&&flags.some(f=>f!=="Heavy workday"))return {level:"reduced",flags:flags.length?flags:["Reported poor recovery"],factor:.65,note:"Reduce working sets, keep 3–4 reps in reserve and keep cardio easy. Rest if needed."};
 return {level:"normal",flags,factor:1,note:"Train as planned if you feel well. Adjust effort if your condition changes."};
}

// Review only completed calendar weeks; decisions stay stable throughout the current week.
function weekStart(date){const d=new Date(date+"T12:00:00Z");if(!Number.isFinite(+d))return null;d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)}
function shiftDate(date,n){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function weeklyReview(p,history=[],checks=[],date,sessions=[],gym="main",policy=null){
 const b=policy||periodisation(history,checks,date,sessions,p,gym),last=b.ledger.at(-1),current=last?.effective===weekStart(date);
 return {status:b.phase==="recovery"?"recover":b.phase==="build"?"progress":"maintain",adjustments:current?last.changes:{},reasons:current?last.reasons:{},recentDays:current?last.days:0,priorDays:b.ledger.at(-2)?.days||0,note:b.note,policy:b};
}
// Redistribute the same weekly direct dose inside the user's chosen days.
// Recovery gaps are observations, not a universal spacing requirement.
function redistributeFrequency(p,schedules,groups={},preserveMainLifts=false){
 const minutes=items=>sessionDuration(items).strength;
 const counts=(rows,m)=>rows.map(r=>r.items.filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0));
 const ordered=schedules.filter(r=>!r.items.some(x=>x.support)).sort((a,b)=>(a.day+6)%7-(b.day+6)%7);
 if(ordered.length<2)return schedules;
 const daysInOrder=[...new Set(p.days)].sort((a,b)=>(a+6)%7-(b+6)%7);
 const available=library.filter(x=>eligible(p,x)),labels=coachSplit(p,available);
 const focused=!available.some(x=>x.pattern==="lower")&&fiveDayPools(p,available,daysInOrder)||labels.map(label=>available.filter(x=>splitPatterns[label].includes(x.pattern)));
 const gaps=days=>days.map((d,i)=>(days[(i+1)%days.length]-d+7)%7||7);
 for(const m of muscles){
  const g=groups[m],spacing=g?.spacing;if(!spacing||!spacing.tolerated&&!spacing.reviewSpacing||p.muscles[m]==="exclude")continue;
  const originals=ordered.flatMap(r=>r.items.filter(x=>x.muscle===m&&!x.support)),total=originals.reduce((n,x)=>n+x.sets,0);
  if(total<2||!originals.length)continue;
  const present=ordered.filter(r=>r.items.some(x=>x.muscle===m)).map(r=>(r.day+6)%7),minGap=spacing.reviewSpacing?Math.max(2,spacing.tolerated?.[0]||Math.min(4,spacing.min+1)):Math.max(1,spacing.tolerated[0]);
  const wanted=spacing.reviewSpacing?Math.max(1,Math.min(present.length,Math.floor(7/minGap))):Math.max(present.length,total>=4?2:1);
  const score=(days,loads)=>1000*gaps(days).reduce((n,g)=>n+Math.max(0,minGap-g),0)+100*Math.abs(days.length-wanted)+Math.max(...loads);
  const oldLoads=counts(ordered,m).filter(Boolean);let bestScore=score(present,oldLoads),best=null;
  const pool=[...new Map(originals.map(x=>[x.id,x])).values()];
  const mainIds=items=>items.filter(x=>x.muscle===m&&isMainLift(x)).map(x=>x.id).sort().join("|");
  const protectedSlots=preserveMainLifts&&originals.some(isMainLift)
   ?new Map(ordered.map(r=>[r.day,mainIds(r.items)])):null;
  for(let mask=1;mask<(1<<ordered.length);mask++){
   const selected=ordered.filter((_,i)=>mask&(1<<i)),n=selected.length;if(n>total||n>wanted||Math.ceil(total/n)>8)continue;
   const loads=selected.map((_,i)=>Math.floor(total/n)+(i<total%n?1:0)),days=selected.map(r=>(r.day+6)%7),rank=score(days,loads);if(rank>=bestScore)continue;
   const candidate=ordered.map(r=>({day:r.day,items:r.items.filter(x=>x.muscle!==m)}));let feasible=true;
   selected.forEach((r,i)=>{
    const target=candidate.find(c=>c.day===r.day),existing=r.items.filter(x=>x.muscle===m),choices=[...new Map([...existing,...pool].map(x=>[x.id,x])).values()];let remaining=loads[i];
    const allowed=focused?new Set(focused[daysInOrder.indexOf(r.day)]?.map(x=>x.id)):null;
    for(const x of choices){if(!remaining)break;if(!eligible(p,x)||(allowed&&!allowed.has(x.id))||target.items.some(y=>y.id===x.id))continue;const sets=Math.min(4,remaining);target.items.push({...x,sets,frequencyAdjustment:true});remaining-=sets}
    if(remaining||target.items.length>8||minutes(target.items)>Number(p.minutes))feasible=false;
   });
   if(!feasible||(protectedSlots&&candidate.some(row=>mainIds(row.items)!==protectedSlots.get(row.day))))continue;
   bestScore=rank;best=candidate;
  }
  if(best){
   const newDays=best.filter(r=>r.items.some(x=>x.muscle===m)).map(r=>r.day).sort(),observed=[...(g.exposureDays||[])].sort(),trial=JSON.stringify(newDays)!==JSON.stringify(observed);
   for(const r of ordered){const next=best.find(c=>c.day===r.day);r.items=next.items.map(x=>x.muscle===m?{...x,frequencyTrial:trial,recoveryReason:"Redistributed the same weekly dose across your selected days using observed recovery."}:x)}
   for(const r of schedules){const updated=ordered.find(o=>o.day===r.day);if(updated)r.items=updated.items}
  }
 }
 return schedules;
}
function allocateDose(p,targets,groups={}){
 const schedules=weeklyPlan(p);
 const labels=coachSplit(p),orderedDays=[...p.days].sort((a,b)=>(a+6)%7-(b+6)%7);
 for(const m of muscles){
  const choices=schedules.flatMap(r=>r.items.filter(x=>x.muscle===m).map(x=>({r,x})));
  const base=choices.reduce((n,c)=>n+c.x.sets,0),target=targets[m]??base;
  let delta=p.muscles[m]==="exclude"?0:target-base;
  while(delta<0){const best=choices.filter(c=>!c.x.support&&c.x.sets>1).sort((a,b)=>b.x.sets-a.x.sets)[0];if(!best){const removableChoices=choices.filter(c=>!c.x.support&&c.x.sets===1),removable=removableChoices.findLast(c=>!isMainLift(c.x))||removableChoices.at(-1);if(!removable)break;removable.r.items=removable.r.items.filter(x=>x!==removable.x);choices.splice(choices.indexOf(removable),1);delta++;continue}best.x.sets--;best.x.volumeAdjustment=(best.x.volumeAdjustment||0)-1;delta++}
 }
 // Apply all reductions first, so retained work can use time freed elsewhere.
 for(const m of muscles){
  const choices=schedules.flatMap(r=>r.items.filter(x=>x.muscle===m).map(x=>({r,x})));
  const base=choices.reduce((n,c)=>n+c.x.sets,0),target=targets[m]??base;
  let delta=p.muscles[m]==="exclude"?0:target-base;
  while(delta>0){
   const best=choices.filter(c=>!c.x.support&&c.x.sets<knowledge.volume.maxAutoSets&&sessionDuration(c.r.items.map(x=>x===c.x?{...x,sets:x.sets+1}:x)).strength<=Number(p.minutes)).sort((a,b)=>a.x.sets-b.x.sets)[0];
   if(best){best.x.sets++;best.x.volumeAdjustment=(best.x.volumeAdjustment||0)+1;delta--;continue}
   const all=schedules.flatMap(r=>r.items);
   const pool=library.filter(x=>x.muscle===m&&eligible(p,x)&&!all.some(y=>y.id===x.id)).sort((a,b)=>Number(isolation(b))-Number(isolation(a))||rank(p,b)-rank(p,a));
   let added=false;
   for(const r of schedules.slice().sort((a,b)=>sessionDuration(a.items).strength-sessionDuration(b.items).strength)){
    if(r.items.length>=8)continue;
    const x=pool.find(x=>{
     if(!splitPatterns[labels[orderedDays.indexOf(r.day)]].includes(x.pattern))return false;
     if(m!=="Core"&&!isolation(x)&&!r.items.some(y=>y.pattern===x.pattern)&&r.items.length)return false;
     const [min,max]=repRange(p,x);return sessionDuration([...r.items,{...x,min,max,sets:1}]).strength<=Number(p.minutes);
    });
    if(!x)continue;
    const [min,max]=repRange(p,x),entry={...x,min,max,sets:1,volumeAdjustment:1,coverageStarter:true};
    r.items.push(entry);choices.push({r,x:entry});delta--;added=true;break
   }
   if(!added)break;
  }
 }
 const adjusted=redistributeFrequency(p,schedules,groups,true);
 return (p.legacySetBaseline||!Object.values(groups).some(g=>g?.spacing)?adjusted:varyWeek(p,adjusted))
  .map(row=>({...row,items:orderProgramme(p,row.items)}));
}
function reviewedWeek(p,history,checks,date,sessions=[],gym=null,policy=null){
 if(!date)return weeklyPlan(p);
 const block=policy||periodisation(history,checks,date,sessions,p,gym);
 // Keep the selection evidence fixed so an isolation lift cannot displace a main lift at rollover.
 const start=block.mainLiftStart||block.cycleStart;
 const hasBlock=!block.learning&&validDate(start)&&start<=date;
 const learnedScores=hasBlock
  ?learnedPreferences(p,history.filter(h=>h?.date<start).sort((a,b)=>a.date.localeCompare(b.date)),start,gym,sessions.filter(s=>s?.date<start))
  :{};
 const rows=allocateDose({...p,learnedScores},block.targets,block.groups);
 const boundary=block.cycleStart;
 if(hasBlock&&validDate(boundary)&&boundary>start&&boundary<=date){
  // Only review the isolation slots already allocated. Re-ranking the entire
  // weekly plan here could silently displace established compound lifts.
  const oldHistory=history.filter(h=>h?.date<boundary),intro=familiarisation(oldHistory,boundary);
  const recent=oldHistory.filter(h=>h.date>=shiftDate(boundary,-56)).sort((a,b)=>a.date.localeCompare(b.date)),oldChecks=checks.filter(c=>c.date<boundary);
  const byId=new Map();for(const h of recent){if(!byId.has(h.id))byId.set(h.id,[]);byId.get(h.id).push(h)}
  const retained=new Map();
  for(const h of oldHistory.slice().sort((a,b)=>a.date.localeCompare(b.date))){
   if((h.gymId||"main")!==(gym||"main")||!h.cycleSlot||h.complete===false||h.pain||h.support||h.adapted||!workSets(h).length)continue;
   retained.set(h.cycleSlot,h.id);
  }
  const scores=learnedPreferences(p,oldHistory,boundary,gym,sessions.filter(s=>s?.date<boundary));
  const used=new Set(rows.flatMap(r=>r.items.map(x=>x.id)));
  const signals=new Map();
  const review=x=>{
   if(!signals.has(x.id))signals.set(x.id,byId.has(x.id)?exerciseSensation(x,byId.get(x.id),boundary,gym,undefined,intro,{checks:oldChecks,phase:"build"}):null);
   return signals.get(x.id);
  };
  for(const row of rows)for(let i=0;i<row.items.length;i++){
   const x=row.items[i];
   if(!isolation(x)||isMainLift(x)||p.preferred.includes(x.id))continue;
   const slot=row.day+":"+x.id;
   const compatible=y=>y&&y.muscle===x.muscle&&y.pattern===x.pattern&&isolation(y)&&eligible(p,y)&&(y.id===x.id||!used.has(y.id));
   const prescription=y=>{const [min,max]=repRange(p,y);return {...x,...y,min,max,sets:x.sets,weeklyTemplateId:x.weeklyTemplateId||x.id,cycleReview:true,cycleSlot:slot}};
   const fits=y=>sessionDuration(row.items.map((v,j)=>j===i?prescription(y):v)).strength<=Number(p.minutes);
   const saved=library.find(y=>y.id===retained.get(slot));
   const prior=compatible(saved)&&fits(saved)?saved:x;
   let selected=prior;
   if(review(prior)?.status==="consider-alternative"){
    const choices=library.filter(y=>y.id!==prior.id&&compatible(y)&&fits(y)&&review(y)?.status!=="consider-alternative")
     .sort((a,b)=>Number(b.movement===prior.movement)-Number(a.movement===prior.movement)||rank({...p,learnedScores:scores},b)-rank({...p,learnedScores:scores},a));
    if(choices.length)selected=choices[0];
   }
   if(selected.id!==x.id||saved){row.items[i]=prescription(selected);used.add(selected.id)}

  }
 }
 return rows.map(row=>({...row,items:row.items.map(x=>({...x,volumeTrial:(block.trialMuscles||[]).includes(x.muscle)}))}));
}
function reviewedPlan(p,day,history,checks,date,sessions=[],gym=null,policy=null){
 if(!date)return plan(p,day);
 return reviewedWeek(p,history,checks,date,sessions,gym,policy).find(row=>row.day===day)?.items||[];
}

function nextSetting(current,step,weights,direction){
 if(current==null||current==="")return null;
 const n=Number(current);
 if(weights?.length)return direction>0?weights.find(w=>w>n)??null:weights.findLast(w=>w<n)??null;
 const increment=Number(step),value=Math.round((n+direction*increment)*100)/100;
 return increment>0&&increment<=50&&value>=0&&value<=1000?value:null;
}
function weightsFor(inventory,x){return inventory?.["lift:"+x.id]||inventory?.["equipment:"+x.equipment]||null}
function repFallback(x,history,target,reason){
 const latest=history.findLast(h=>h.id===x.id&&!h.pain&&!h.cleared&&!h.adapted&&!h.support&&workSets(h).length);
 const sets=latest?workSets(latest):[];
 const floor=Math.max(x.max,sets.length?Math.min(...sets.map(s=>Number(s.reps))):x.max);
 const nextReps=!x.manualTargets&&floor<30?floor+1:null;
 return {...target,suggested:null,nextReps,note:reason+(nextReps?" Keep the setting and aim for "+nextReps+" controlled reps with the prescribed reserve.":" Keep the current target and prescribed reserve.")};
}
function loadRecommendation(x,history,step,recovery="good",weights=null){
 const t=target(x,history,recovery),w=t.weight,assisted=loadMode(x)==="assistance";
 if(assisted){
  const direction=t.status==="progress"?-1:t.status==="reduce"?1:0;
  const next=direction&&recovery==="good"&&!x.adapted&&!x.support?nextSetting(w,step,weights,direction):null;
  const ok=next!==null&&direction!==0&&(direction>0||w>0&&(w-next)/w<=.10);
  if(t.status==="progress"&&!ok&&(weights||Number(step)>0)&&recovery==="good"&&!x.adapted&&!x.support)return repFallback(x,history,t,"The next assistance setting is unavailable or too large a change.");
  const note=t.status==="progress"?(ok?"Use "+next+" kg of assistance for a harder set.":"Keep the assistance steady and progress reps or control.") : t.status==="reduce"?"Use more assistance or stop the set.":t.status==="baseline"?"Choose enough assistance to reach the target reserve.":t.note;
  return {...t,suggested:ok?next:null,note};
 }
 if(loadMode(x)==="bodyweight")return {...t,suggested:null,note:t.status==="progress"?"Progress controlled repetitions or choose a suitable variation.":t.note};
 const candidate=nextSetting(w,step,weights,t.status==="reduce"?-1:1);
 if(weights&&candidate===null&&t.status==="progress")return repFallback(x,history,t,"This is the heaviest available setting.");
 const inc=weights?candidate===null?0:Math.abs(candidate-w):Number(step);
 if(w===null||!Number.isFinite(w)||w<=0||!Number.isFinite(inc)||inc<=0||(!weights&&inc>50)||x.support||x.adapted||recovery!=="good")return {...t,suggested:null};
 if(t.status==="progress"&&inc/w>knowledge.load.maxIncrease)return repFallback(x,history,t,"The next weight step is too large.");
 if(t.status==="progress"&&inc/w<=knowledge.load.maxIncrease)return {...t,suggested:Math.round((w+inc)*100)/100};
 if(t.status==="reduce"&&inc<w&&inc/w<=.20)return {...t,suggested:Math.round((w-inc)*100)/100};
 return {...t,suggested:null};
}

/* Versioned deterministic replay. Inputs are the durable ledger: no render writes,
   counters or inferred hypertrophy. Numeric gates below are FORGE policies. */
// Temporary reduced training is a scheduling policy, not an inferred maintenance threshold.
function validMaintenancePeriods(periods){return periods===undefined||Array.isArray(periods)&&periods.length<=52&&periods.every(v=>v&&validDate(v.from)&&validDate(v.to)&&v.to>=v.from&&(Date.parse(v.to)-Date.parse(v.from))/86400000<=27)&&periods.every((v,i)=>periods.every((w,j)=>i===j||v.to<w.from||v.from>w.to))}
function maintenancePrescription(x,periods,date){
 if(!validMaintenancePeriods(periods)||!periods?.some(v=>v.from<=date&&date<=v.to)||x.maintenance)return x;
 const count=Array.isArray(x.sets)?x.sets.length:x.sets,n=Math.min(count,2,Math.max(1,Math.ceil(count*.5)));
 return {...x,sets:Array.isArray(x.sets)?x.sets.slice(0,n):n,rir:Math.max(3,x.rir||0),support:true,adapted:true,maintenance:true,recoveryReason:"Temporary maintenance: reduced sets, controlled effort and no load increase. Your saved programme stays in place."};
}
function doseSignature(p){return JSON.stringify([p.days,p.minutes,p.experience,p.goal,p.work,p.muscles,p.equipment,p.excluded,p.unavailable||[],...(p.splitPreference&&p.splitPreference!=="auto"&&!p.routineDose?[p.splitPreference]:[]),...(p.routineDose?[p.routineDose]:[])])}
function blockOutcome(p,number,from,end,records,checks,reason){
 const stop=shiftDate(end,7),rows=records.filter(h=>h.date>=from&&h.date<stop),rated=checks.filter(c=>c.date>=from&&c.date<stop),days=new Set(rows.map(h=>h.date)).size;
 const groups=Object.fromEntries(muscles.map(m=>{
  const direct=rows.filter(h=>h.x.muscle===m&&!h.adapted&&!h.support&&!h.pain&&h.complete!==false),weeks=new Map(),last=new Map();let up=0,down=0,pairs=0;
  for(const h of direct){const key=(h.gymId||"main")+":"+h.id,old=last.get(key);last.set(key,h);const w=weekStart(h.date);if(!weeks.has(w))weeks.set(w,{sets:0,dates:new Set()});weeks.get(w).sets+=h.sets.length;weeks.get(w).dates.add(h.date);
   if(!old)continue;const change=compareWorkSets(h.x,old,h);if(!change||change==="mixed")continue;
   pairs++;if(change==="up")up++;if(change==="down")down++;
  }
  const tolerated=[...weeks].filter(([w,v])=>v.dates.size>=1&&rated.filter(c=>c.date>=w&&c.date<shiftDate(w,7)&&c.level==='normal'&&validSorenessRatings(c.muscleSoreness)&&c.muscleSoreness[m]<=3).length>=2).map(([,v])=>v.sets),sustainableDose=tolerated.length>=2&&down<=up?Math.min(...tolerated.slice(-2)):null;
  return [m,{pairs,up,down,sustainableDose,recommendation:down>=2&&down>up?"Review recovery and reduce demanding work before another build.":up>=2&&up>down?"Keep the successful exercise structure and progress conservatively.":"Keep collecting comparable evidence; a change is not required."}];
 }));
 return {number,end,weeks:new Set(rows.map(h=>weekStart(h.date))).size,reason,from,days,groups};
}
function validOutcomeGroups(o){return o.groups===undefined||!!o.groups&&muscles.every(m=>{const g=o.groups[m];return g&&[g.pairs,g.up,g.down].every(n=>Number.isInteger(n)&&n>=0)&&(g.sustainableDose===null||Number.isInteger(g.sustainableDose)&&g.sustainableDose>=0&&g.sustainableDose<=1000)&&typeof g.recommendation==='string'&&g.recommendation.length<=500})}
function validPhaseEvents(v){return (v.outcomes===undefined||Array.isArray(v.outcomes)&&v.outcomes.length<=12&&v.outcomes.every(o=>o&&Number.isInteger(o.number)&&o.number>=1&&validDate(o.end)&&Number.isInteger(o.weeks)&&o.weeks>=0&&typeof o.reason==="string"&&o.reason.length<=500&&validOutcomeGroups(o)))&&(v.transitions===undefined||Array.isArray(v.transitions)&&v.transitions.length<=12&&v.transitions.every(t=>t&&["baseline","build","hold","recovery","reentry"].includes(t.from)&&["baseline","build","hold","recovery","reentry"].includes(t.to)&&validDate(t.effective)&&typeof t.reason==="string"&&t.reason.length<=500))}
function validCycleSettings(p){return (p.blockLength===undefined||Number.isInteger(p.blockLength)&&p.blockLength>=4&&p.blockLength<=8)&&(p.blockEvents===undefined||Array.isArray(p.blockEvents)&&p.blockEvents.length<=50&&p.blockEvents.every(e=>e&&validDate(e.date)&&validDate(e.cycleStart)&&["deload","extend"].includes(e.action)))}
function validCycleFields(v){return v.cycleVersion===undefined||v.cycleVersion===2&&(v.cycleStart===null||validDate(v.cycleStart))&&Number.isInteger(v.buildWeeks)&&v.buildWeeks>=0&&v.buildWeeks<=10000&&Number.isInteger(v.recoveryWeeks)&&v.recoveryWeeks>=0&&v.recoveryWeeks<=10000&&[null,"planned","systemic"].includes(v.recoveryKind)}
function trainingAssessment(history=[],cardio=[],date,gym="main"){
 const rows=doseRecords(history,shiftDate(date,1),gym).filter(h=>!h.pain&&!h.adapted&&!h.support&&h.complete!==false),ids=new Map();
 for(const h of rows){if(!ids.has(h.id))ids.set(h.id,[]);ids.get(h.id).push(h)}
 const exercises=[...ids].map(([id,records])=>{const last=records.at(-1),sets=last.sets;return {id,name:last.x.name,dates:new Set(records.map(h=>h.date)).size,weight:sets[0].weight,reps:sets[0].reps,rir:knownRir(sets[0])?Number(sets[0].rir):null}});
 const aerobic=cardio.filter(c=>c&&validDate(c.date)&&c.date<=date&&(c.gymId||"main")===gym&&Number(c.minutes)>0&&Number(c.minutes)<=600),days=new Set(rows.map(h=>h.date)).size,cardioDays=new Set(aerobic.map(c=>c.date)).size;
 return {strengthDays:days,exercises,knownEffort:exercises.filter(x=>x.rir!==null).length,cardioDays,confidence:days>=3&&exercises.some(x=>x.dates>=3)?"provisional starting picture":"collecting observations",note:"Logged loads, repetitions, reserve and tolerable cardio guide your starting prescriptions. These are not maximal strength or laboratory fitness tests."};
}
function familiarisation(history=[],date,sessions=[]){
 const known=new Set(library.map(x=>x.id)),dates=new Map();
 for(const h of history)if(h&&known.has(h.id)&&validDate(h.date)&&h.date<=date&&!h.pain&&!h.cleared&&Array.isArray(h.sets)&&h.sets.some(s=>s&&s.done===true&&!s.warm&&s.weight!==""&&s.weight!=null&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number(s.weight)<=1000&&s.reps!==""&&s.reps!=null&&Number.isInteger(Number(s.reps))&&Number(s.reps)>=1&&Number(s.reps)<=200)){
  if(!dates.has(h.date))dates.set(h.date,[]);dates.get(h.date).push(h);
 }
 const savedByDate=new Map();for(const session of sessions)if(session&&validDate(session.date)&&Number(session.sets)>0){if(!savedByDate.has(session.date))savedByDate.set(session.date,[]);savedByDate.get(session.date).push(session)}
 const completed=[...dates].filter(([day,rows])=>{const saved=savedByDate.get(day)||[];return saved.length?saved.some(s=>s.kind!=="quick"&&s.complete===true)||saved.every(s=>s.kind!=="quick"&&s.complete===undefined)&&rows.every(h=>h.complete!==false&&h.sessionComplete!==false):rows.every(h=>h.complete!==false&&h.sessionComplete!==false)}).map(([d])=>d).sort();
 const first=completed[0]||null,earliestEnd=first?shiftDate(first,7):null,elapsed=first?Math.max(0,Math.floor((Date.parse(date)-Date.parse(first))/86400000)):0,end=earliestEnd;
 return {first,end,earliestEnd,completed:completed.length,required:0,remainingSessions:0,elapsed,learning:!end||date<end,day:first?Math.min(7,elapsed+1):0,remaining:first?Math.max(0,7-elapsed):7,note:"One calendar week from your first completed strength session. Practise technique, feedback and pacing; recovery still takes priority."};
}
function mesocycleLength(p){return Number.isInteger(p?.blockLength)&&p.blockLength>=4&&p.blockLength<=8?p.blockLength:p?.experience==="new"?6:5}
// Exercise selection can retain a start date later than the current cycle start.
function validPhaseState(v){return v===undefined||!!v&&["baseline","build","hold","recovery","reentry"].includes(v.phase)&&Number.isInteger(v.number)&&v.number>=1&&v.number<=10000&&Number.isInteger(v.week)&&v.week>=1&&v.week<=10000&&validDate(v.phaseStart)&&Number.isInteger(v.activeWeeks)&&v.activeWeeks>=0&&v.activeWeeks<=10000&&(v.lastWeek===null||validDate(v.lastWeek))&&Number.isInteger(v.lastPoor)&&v.lastPoor>=0&&v.lastPoor<=7&&validPhaseEvents(v)&&validCycleFields(v)&&(v.mainLiftStart===undefined||validDate(v.mainLiftStart))}
function validDoseAnchor(a){return !!a&&a.version===1&&(a.layout===undefined||[2,3,4,5,6,7,8].includes(a.layout))&&(a.setBaseline===undefined||a.setBaseline===3)&&validDate(a.from)&&typeof a.signature==="string"&&a.signature.length<=10000&&a.targets&&muscles.every(m=>Number.isInteger(a.targets[m])&&a.targets[m]>=0&&a.targets[m]<=80)&&validPhaseState(a.phaseState)&&(a.volumeTrials===undefined||a.volumeTrials&&validDate(a.volumeTrials.week)&&Array.isArray(a.volumeTrials.muscles)&&a.volumeTrials.muscles.every(m=>muscles.includes(m)))}
function doseAnchor(p,date,targets=null,policy=null){const c=p.routineDose?null:programmeCoverage(p),anchor={version:1,from:weekStart(date),signature:doseSignature(p),setBaseline:3,layout:8,targets:Object.fromEntries(muscles.map(m=>[m,targets?.[m]??p.routineDose?.[m]??c[m].sets]))};if(policy)anchor.volumeTrials={week:weekStart(date),muscles:policy.trialMuscles||[]};if(policy)anchor.phaseState={cycleVersion:2,cycleStart:policy.cycleStart,mainLiftStart:policy.mainLiftStart,buildWeeks:policy.buildWeeks,recoveryKind:policy.recoveryKind,recoveryWeeks:policy.recoveryWeeks,phase:policy.phase,number:policy.number,week:policy.week,phaseStart:policy.phaseStart,activeWeeks:policy.activeWeeks,lastWeek:policy.lastWeek,lastPoor:policy.lastPoor,outcomes:policy.outcomes.slice(-12),transitions:policy.transitions.slice(-12)};return anchor}
function compactDoseAnchors(sessions){
 if(!Array.isArray(sessions))return sessions;
 const anchors=sessions.flatMap((s,i)=>s?.doseAnchor&&validDate(s.date)&&validDate(s.doseAnchor.from)?[{i,date:s.date,anchor:s.doseAnchor,gym:s.gymId||"main"}]:[]);
 if(anchors.length<=2)return sessions;
 // Retain the latest two dates per gym and profile configuration for replay.
 anchors.sort((a,b)=>b.date.localeCompare(a.date)||b.anchor.from.localeCompare(a.anchor.from)||JSON.stringify(b.anchor).localeCompare(JSON.stringify(a.anchor)));
 const recorded=new Map(),remove=new Set();
 for(const {i,date,anchor,gym} of anchors){
  const key=JSON.stringify([gym,anchor.signature]),kept=recorded.get(key)||[];
  if(kept.length>=2||kept.includes(date))remove.add(i);
  else recorded.set(key,[...kept,date]);
 }
 const phaseKeep=new Set(anchors.filter(a=>!remove.has(a.i)&&a.anchor.phaseState).filter((a,i,arr)=>arr.findIndex(b=>b.date===a.date)===i).slice(0,2).map(a=>a.i));
 if(!remove.size&&anchors.every(a=>!a.anchor.phaseState||phaseKeep.has(a.i)))return sessions;
 return sessions.map((s,i)=>{
  if(remove.has(i)){const {doseAnchor,...record}=s;return record}
  if(s?.doseAnchor?.phaseState&&!phaseKeep.has(i)){const {phaseState,...doseAnchor}=s.doseAnchor;return {...s,doseAnchor}}
  return s;
 });
}
function doseRecords(history,date,gym=null){
 const byId=new Map(library.map(x=>[x.id,x])),unique=new Map(),clears=new Map();
 for(const h of history)if(h&&validDate(h.date)&&h.date<=date&&h.cleared)clears.set(h.id,[clears.get(h.id)||"",h.date].sort().at(-1));
 for(const h of history){
  if(!h||!validDate(h.date)||h.date>=date||!Array.isArray(h.sets)||!byId.has(h.id)||gym!==null&&(h.gymId||"main")!==gym||h.date<=(clears.get(h.id)||""))continue;
  const sets=h.sets.filter(s=>s&&s.done===true&&!s.warm&&s.reps!==""&&s.reps!=null&&Number.isInteger(Number(s.reps))&&Number(s.reps)>=1&&Number(s.reps)<=200&&s.weight!==""&&s.weight!=null&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number(s.weight)<=1000);
  if(!sets.length)continue;
  const row={...h,sets,x:byId.get(h.id)},key=(h.gymId||"main")+":"+h.date+":"+h.id,old=unique.get(key);
  // Duplicate dates cannot create exposures or extra dose. Stable choice for imports.
  if(!old||JSON.stringify(row)>JSON.stringify(old))unique.set(key,row);
 }
 return [...unique.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
function spacingEvidence(records,checks,muscle){
 records=records.filter(h=>!h.adapted&&!h.support&&!h.pain&&h.complete!==false);
 const dates=[...new Set(records.filter(h=>h.x?.muscle===muscle&&!h.adapted&&!h.support&&!h.pain&&h.complete!==false).map(h=>h.date))].sort(),byDate=new Map(checks.map(c=>[c.date,c])),observations=[];
 for(let i=1;i<dates.length;i++){
  const previous=dates[i-1],date=dates[i],check=byDate.get(date);if(!validSorenessRatings(check?.muscleSoreness))continue;
  const pairs=records.filter(h=>h.date===date&&h.x?.muscle===muscle).flatMap(h=>{const prev=records.find(r=>r.date===previous&&r.id===h.id&&(r.gymId||"main")===(h.gymId||"main"));if(!prev)return [];const change=compareWorkSets(h.x,prev,h,true);return change&&change!=="mixed"?[{declined:change==="down"}]:[]});
  if(!pairs.length)continue;
  observations.push({gap:(Date.parse(date)-Date.parse(previous))/864e5,recovered:check.level==="normal"&&check.muscleSoreness[muscle]<=3&&!pairs.some(p=>p.declined),concern:check.muscleSoreness[muscle]>=4&&pairs.some(p=>p.declined)});
 }
 const good=observations.filter(o=>o.recovered),bad=observations.filter(o=>o.concern);
 return {pairs:observations.length,tolerated:good.length>=3?[Math.min(...good.map(o=>o.gap)),Math.max(...good.map(o=>o.gap))]:null,reviewSpacing:bad.length>=3,note:bad.length>=3?"Repeated soreness with decline at the next exposure: consider redistributing current weekly volume across your available days before adding work.":good.length>=3?"These gaps coincided with acceptable recorded recovery and comparable performance. Keep tolerated spacing; there is no universal 48-hour requirement.":"More matched exposure and recovery pairs are needed before recommending a different frequency."};
}
function periodisation(history=[],checks=[],date,sessions=[],p=null,gym="main",details=true){
 if(!validDate(date))return {version:1,phase:"baseline",number:1,week:1,activeWeeks:0,factor:1,note:"Establish a training baseline.",groups:{},ledger:[],transitions:[]};
 const start=weekStart(date),all=doseRecords(history,date),rows=gym===null?all:all.filter(h=>(h.gymId||"main")===gym);
 const induction=familiarisation(history,date,sessions),{first,learning}=induction;
 const weeks=new Map(),ensure=w=>{if(!weeks.has(w))weeks.set(w,{week:w,rows:[],phaseRows:[],checks:[],sessions:[]});return weeks.get(w)};
 for(const h of all)if(h.date<start&&!h.support&&h.complete!==false&&h.sessionComplete!==false)ensure(weekStart(h.date)).phaseRows.push(h);
 for(const h of rows)if(h.date<start&&!h.support&&h.complete!==false)weeks.get(weekStart(h.date))?.rows.push(h);
 const checkDays=new Map();for(const c of checks)if(c&&validDate(c.date)&&c.date<start&&["normal","reduced","rest"].includes(c.level))checkDays.set(c.date,c);
 for(const c of checkDays.values())if(weeks.has(weekStart(c.date)))ensure(weekStart(c.date)).checks.push(c);
 const sessionDays=new Map();for(const s of sessions)if(s&&validDate(s.date)&&s.date<start&&Number(s.sets)>0)sessionDays.set(s.date,s);
 for(const s of sessionDays.values())if(weeks.has(weekStart(s.date)))ensure(weekStart(s.date)).sessions.push(s);
 const baseline=p?(details?doseAnchor(p,date):{signature:doseSignature(p),setBaseline:3,layout:8,targets:{}}):null;
 const anchors=sessions.filter(s=>s&&s.date<date&&(gym===null||(s.gymId||"main")===gym)&&validDoseAnchor(s.doseAnchor)&&s.doseAnchor.signature===baseline?.signature&&s.doseAnchor.from<=weekStart(s.date)).sort((a,b)=>a.date.localeCompare(b.date)||JSON.stringify(a.doseAnchor).localeCompare(JSON.stringify(b.doseAnchor)));
 const savedAnchor=anchors.at(-1)?.doseAnchor;
 const phaseAnchor=sessions.filter(s=>s&&s.date<date&&validDoseAnchor(s.doseAnchor)&&s.doseAnchor.phaseState?.cycleVersion===2&&s.doseAnchor.from<=weekStart(s.date)).sort((a,b)=>a.date.localeCompare(b.date)||JSON.stringify(a.doseAnchor).localeCompare(JSON.stringify(b.doseAnchor))).at(-1)?.doseAnchor;
 // Layout 4 changes single-day coverage. On one day the old layout 3 used the layout 2 split.
 const legacySingleDay=savedAnchor?.layout===3&&p?.days.length===1;
 const legacyCoverage=details&&savedAnchor?.layout===7&&!p.routineDose?programmeCoverage({...p,previousTimePlan:true}):details&&savedAnchor&&![7,8].includes(savedAnchor.layout)&&(savedAnchor.layout!==6||p.minutes<=30)
  ?programmeCoverage({...p,previousShortSessions:true,previousSplit:savedAnchor.layout!==6,coverageLegacy:![5,6].includes(savedAnchor.layout),legacySetBaseline:savedAnchor.setBaseline!==3},
    savedAnchor.layout===2||legacySingleDay?(profile,day)=>plan(profile,day,2):[3,4,5,6].includes(savedAnchor.layout)?plan:previousPlan)
  :null;
 const anchor=savedAnchor?{...savedAnchor,targets:Object.fromEntries(muscles.map(m=>{
  const saved=savedAnchor.targets[m],standard=baseline.targets[m];
  if(m==="Forearms"&&p.muscles[m]!=="priority"&&details&&![5,6,7,8].includes(savedAnchor.layout))return [m,Math.min(saved,standard)];
  if(!legacyCoverage)return [m,saved];
  const previous=legacyCoverage[m].sets;
  // Carry forward previously reduced doses, and move the old default to the new plan.
  return [m,saved<previous?Math.min(saved,standard):standard+saved-previous];
 }))}:baseline;
 const targets=anchor&&details?Object.fromEntries(muscles.map(m=>[m,p.muscles[m]==="exclude"?0:Math.min(anchor.targets[m],baseline.targets[m]+4)])):{},ledger=[],transitions=[...(phaseAnchor?.phaseState?.transitions||[])],outcomes=[...(phaseAnchor?.phaseState?.outcomes||[])];
 const observations=Object.fromEntries(muscles.map(m=>[m,[]])),previousExercise=new Map(),savedPhase=phaseAnchor?.phaseState||null;
 let cycleStart=savedPhase?.cycleStart||induction.end||induction.earliestEnd||start,buildWeeks=savedPhase?.buildWeeks||0,recoveryKind=savedPhase?.recoveryKind||null,recoveryWeeks=savedPhase?.recoveryWeeks||0;
 const mainLiftStart=savedPhase?.mainLiftStart||cycleStart;
 const length=mesocycleLength(p);
 let phase=savedPhase?.phase||"baseline",number=savedPhase?.number||1,blockWeeks=savedPhase?savedPhase.week-1:0,phaseStart=savedPhase?.phaseStart||(first?weekStart(first):start),lastWeek=savedPhase?.lastWeek||null,lastPoor=savedPhase?.lastPoor||0,replayedWeeks=0;
 const move=(next,w,reason)=>{if(next!==phase){transitions.push({from:phase,to:next,effective:shiftDate(w,7),reason});phase=next;phaseStart=shiftDate(w,7)}};
 for(const w of [...weeks.values()].sort((a,b)=>a.week.localeCompare(b.week))){
  const days=new Set(w.phaseRows.map(h=>h.date)).size,poor=w.checks.filter(c=>c.level!=="normal").length,hard=w.sessions.filter(s=>s.review?.effort==="hard"||s.review?.feeling==="exhausted").length;
  const adequate=w.checks.filter(c=>c.level==="normal").length>=Math.max(1,p?Math.ceil(p.days.length*.75):2),systemic=poor>=3||poor>=2&&lastPoor>=2||poor>=1&&hard>=2;
  const before=phase,gap=lastWeek&&w.week>shiftDate(lastWeek,14),replayPhase=!savedPhase||w.week>=phaseAnchor.from;
  const observationWeek=!induction.end||w.week<induction.end;
  if(replayPhase){replayedWeeks++;
   if(systemic){if(phase!=="recovery"){recoveryWeeks=0;recoveryKind="systemic"}move("recovery",w.week,"Repeated systemic recovery concerns: begin a lighter phase early.")}
   else if(phase!=="recovery"&&(p?.blockEvents||[]).some(e=>e.action==="deload"&&e.cycleStart===cycleStart&&e.date>=w.week&&e.date<shiftDate(w.week,7))){recoveryKind="planned";recoveryWeeks=0;move("recovery",w.week,"Requested an early lighter phase.")}
   else if(phase==="recovery"){
    if(w.week>=phaseStart)recoveryWeeks++;
    const completedDeload=recoveryKind==="planned"&&w.phaseRows.some(h=>h.date>=phaseStart&&h.adapted===true&&!h.pain&&h.complete!==false);
    if(recoveryWeeks>=1&&adequate&&poor===0){
     if(completedDeload){
      const outcome=blockOutcome(p,number,cycleStart,w.week,rows,[...checkDays.values()],"Planned lighter week completed");
      outcomes.push(outcome);number++;blockWeeks=0;buildWeeks=0;recoveryWeeks=0;recoveryKind=null;cycleStart=shiftDate(w.week,7);
      move("build",w.week,"Lighter week completed: start the next block conservatively.");
      for(const m of muscles)if(details&&anchor&&shiftDate(w.week,7)>=anchor.from)targets[m]=Math.min(targets[m],outcome.groups[m].sustainableDose??baseline.targets[m]);
     }else if(recoveryKind==="systemic"&&days>=1){
      recoveryWeeks=0;recoveryKind=null;
      move("reentry",w.week,"Recovery improved: return gradually within the same block.");
     }
    }
   }else if(gap){move("reentry",w.week,"Training resumed after an interruption; rebuild conservatively.")}
   else if(phase==="reentry"){
    if(adequate&&poor===0&&days>=Math.min(2,Math.max(1,p?.days?.length||2)))move(observationWeek?"baseline":"build",w.week,"Return week tolerated; resume controlled training.");
   }else if(observationWeek)move("baseline",w.week,"Familiarisation: practise feedback, technique and pacing before the first block.");
   else {
    buildWeeks++;blockWeeks=buildWeeks;
    const extension=(p?.blockEvents||[]).filter(e=>e.action==="extend"&&e.cycleStart===cycleStart&&e.date<=shiftDate(w.week,6)).length;
    const buildLimit=Math.min(7,length-1+Math.min(2,extension));
    if(buildWeeks>=buildLimit){recoveryKind="planned";recoveryWeeks=0;move("recovery",w.week,"Planned accumulation completed: take a lighter week before the next block.")}
    else if(poor>0||!adequate)move("hold",w.week,"Continue the block at a steady dose; recovery coverage does not support escalation.");
    else move("build",w.week,"Build within the block using performance, recovery and workload evidence.");
   }
  }
  const changes={},reasons={};let budget=p?.work==="manual"?1:2;
  for(const m of details&&w.rows.length?muscles:[]){
   const direct=w.rows.filter(h=>h.x.muscle===m),comparable=direct.filter(h=>!h.adapted&&!h.pain&&h.complete!==false),exposures=new Set(comparable.map(h=>h.date)).size;
   const secondarySets=w.rows.filter(h=>secondary(h.x).includes(m)).reduce((n,h)=>n+h.sets.length*.5,0),dose=direct.reduce((n,h)=>n+h.sets.length,0);
   const sore=w.checks.filter(c=>validSorenessRatings(c.muscleSoreness)&&c.muscleSoreness[m]>=4).length,severe=w.checks.filter(c=>validSorenessRatings(c.muscleSoreness)&&c.muscleSoreness[m]>=7).length;
   const local=w.checks.filter(c=>validSorenessRatings(c.muscleSoreness)).length>=3;
   let up=0,down=0,flat=0,pairs=0;
   for(const h of comparable){const key=(h.gymId||"main")+":"+h.id,prev=previousExercise.get(key);previousExercise.set(key,h);if(!prev)continue;
    const change=compareWorkSets(h.x,prev,h);if(!change||change==="mixed")continue;
    pairs++;if(change==="up")up++;else if(change==="down")down++;else flat++;
   }
   const effort=comparable.length>0&&comparable.every(h=>h.sets.every(s=>knownRir(s)&&Number(s.rir)>=1&&Number(s.rir)<=4)),feedback=comparable.length>0&&comparable.every(h=>h.feedback==="right"&&h.restFeedback==="right");
   const rated=comparable.filter(h=>sensationOptions.includes(h.pump)&&sensationOptions.includes(h.burn)),ratedDays=new Set(rated.map(h=>h.date)).size;
   const spareCapacity=ratedDays>=2&&rated.every(h=>h.feedback==="easy"&&h.restFeedback==="right"&&h.pump!=="strong"),steadyCapacity=feedback&&flat>=2&&up===0&&ratedDays>=2&&rated.every(h=>h.pump!=="strong");
   const priorityCapacity=feedback&&ratedDays>=2&&up>=2;
   const prior=observations[m].at(-1),productive=up>=2&&down===0&&sore===0&&adequate&&local,concern=sore>=3&&down>=2;
   const repeatedLocal=!!prior&&prior.week===shiftDate(w.week,-7)&&(sore>=3||severe>=2)&&(prior.sore>=3||prior.severe>=2);
   const o={week:w.week,direct:dose,equivalent:dose+secondarySets,exposures,pairs,up,down,flat,productive,concern,repeatedLocal,sore,severe,coverage:local,spareCapacity,steadyCapacity,priorityCapacity,records:comparable};
   observations[m].push(o);
   const afterBaseline=!observationWeek&&prior&&prior.week===shiftDate(w.week,-7)&&prior.week>=shiftDate(first||date,7);
   if(p&&anchor&&w.week>=anchor.from&&(!phaseAnchor||w.week>=phaseAnchor.from)&&p.muscles[m]!=="exclude"){
    if(systemic&&before!=="recovery"||concern||repeatedLocal){
     if((dose>0||prior?.direct>0)&&targets[m]>0){changes[m]=-1;targets[m]=Math.max(1,targets[m]-1);reasons[m]=systemic?"Systemic recovery: reduce before rebuilding.":repeatedLocal?"Persistent local soreness across two weeks: reduce the affected muscle dose and review secondary loading.":"Repeated local soreness with comparable decline; reduce this muscle's dose."}
    }
    else if(!observationWeek&&phase==="build"&&before!=="recovery"&&before!=="reentry"&&budget>0&&adequate&&local&&p.goal!=="fitness"&&["develop","priority"].includes(p.muscles[m])&&targets[m]<(baseline.targets[m]||0)+4&&dose>=targets[m]+1&&down===0&&sore===0&&comparable.some(h=>h.adaptiveBonus===true)){
     const bonus=comparable.filter(h=>h.adaptiveBonus===true&&h.sets.length===1&&["right","easy"].includes(h.feedback)&&h.restFeedback==="right"&&h.sets.every(s=>knownRir(s)&&Number(s.rir)>=2&&Number(s.rir)<=4));
     const tolerated=bonus.some(h=>{
      const following=w.checks.filter(c=>c.date>h.date&&c.date<=shiftDate(h.date,3)&&validSorenessRatings(c.muscleSoreness));
      return following.length>=2&&following.every(c=>c.level==="normal"&&[m,...secondary(h.x)].every(g=>c.muscleSoreness[g]<=2));
     });
     const proposed={...targets,[m]:targets[m]+1};
     if(tolerated&&dose+secondarySets<=Math.max(8,(baseline.targets[m]||0)+4)&&(p.routineDose||allocateDose(p,proposed).flatMap(r=>r.items).filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0)>=proposed[m])){
      changes[m]=1;targets[m]++;budget--;reasons[m]="Completed extra-set trial followed by good recovery: retain the tolerated direct set in the weekly programme.";
     }
    }
    else if(afterBaseline&&phase==="build"&&before!=="recovery"&&before!=="reentry"&&p.muscles[m]!=="maintain"&&p.goal!=="fitness"&&budget>0&&adequate&&local&&sore===0&&prior.sore===0&&exposures>=2&&prior.exposures>=2&&pairs>=2&&down===0&&(pairs>=2&&(p.muscles[m]==="priority"?(spareCapacity&&prior.spareCapacity&&(up>0||flat>=2)||priorityCapacity&&prior.priorityCapacity):(spareCapacity&&prior.spareCapacity&&flat>=2&&up===0||steadyCapacity&&prior.steadyCapacity)))&&effort&&(feedback||spareCapacity)&&dose>=targets[m]&&dose+secondarySets<Math.max(12,(baseline.targets[m]||0)+4)&&targets[m]<(baseline.targets[m]||0)+4){
     const observedDays=[...new Set(comparable.map(h=>new Date(h.date+"T12:00:00Z").getUTCDay()))],spacing={...spacingEvidence(rows.filter(h=>h.date<shiftDate(w.week,7)&&h.date>=shiftDate(w.week,-49)),[...checkDays.values()],m),min:1};
     if(!p.routineDose&&allocateDose(p,targets,{[m]:{spacing,exposureDays:observedDays}}).some(r=>r.items.some(x=>x.muscle===m&&x.frequencyTrial)))continue;
     const proposed={...targets,[m]:targets[m]+1},allocated=p.routineDose?proposed[m]:allocateDose(p,proposed).flatMap(r=>r.items).filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0);
     if(allocated<proposed[m])continue;
     changes[m]=1;targets[m]++;budget--;reasons[m]="Repeated spare capacity or stable performance, good recovery and adequate feedback support a one-set trial within time and set caps.";
    }
   }
  }
  ledger.push({week:w.week,effective:shiftDate(w.week,7),phase,changes,reasons,targets:{...targets},actual:Object.fromEntries(muscles.map(m=>[m,observations[m].at(-1)?.direct??0])),days});
  if(replayPhase){lastWeek=w.week;lastPoor=poor;}
 }
 const early=(p?.blockEvents||[]).filter(e=>e.action==="deload"&&e.cycleStart===cycleStart&&e.date<=date).sort((a,b)=>a.date.localeCompare(b.date))[0];
 if(early&&!learning&&phase!=="recovery"&&(!savedPhase||savedPhase.phaseStart<=early.date)){phase="recovery";phaseStart=early.date;recoveryKind="planned";recoveryWeeks=0;transitions.push({from:"build",to:"recovery",effective:early.date,reason:"Requested an early lighter phase."})}

 const activeWeeks=savedPhase?savedPhase.activeWeeks+replayedWeeks:weeks.size,last=all.at(-1)?.date;
 const completedRecovery=[...checkDays.values()].filter(c=>c.date>=shiftDate(start,-7));
 if(phase==="recovery"&&recoveryKind==="systemic"&&phaseStart<=shiftDate(start,-7)&&completedRecovery.filter(c=>c.level==="normal").length>=3&&!completedRecovery.some(c=>c.level!=="normal")){
  move("reentry",shiftDate(start,-7),"Recovery improved: return gradually within the same block.");recoveryWeeks=0;recoveryKind=null;
 }

 if(last&&last<shiftDate(start,-14)&&phase!=="recovery"){phase="reentry";phaseStart=start}
 if(learning&&!["recovery","reentry"].includes(phase))phase="baseline";
 if(!learning&&phase==="baseline"){
  // A short or incomplete introduction does not establish a weekly volume ceiling.
  phase="build";phaseStart=induction.end;cycleStart=induction.end;buildWeeks=0;blockWeeks=0;transitions.push({from:"baseline",to:"build",effective:induction.end,reason:"One introduction week complete: first periodised block starts."})}
 const groups=Object.fromEntries((details?muscles:[]).map(m=>{
  const os=observations[m],recent=os.filter(o=>o.week>=shiftDate(start,-56)),good=recent.filter(o=>o.productive),bad=recent.filter(o=>o.concern),latest=recent.at(-1),productiveRange=good.length>=2?[Math.min(...good.map(o=>o.direct)),Math.max(...good.map(o=>o.direct))]:null;
  const current=rows.filter(h=>h.date>=start),direct=current.filter(h=>h.x.muscle===m).reduce((n,h)=>n+h.sets.length,0),equivalent=direct+current.filter(h=>secondary(h.x).includes(m)).reduce((n,h)=>n+h.sets.length*.5,0);
  const ceiling=bad.length>=2?{upper:Math.min(...bad.map(o=>o.direct)),source:"Repeated local soreness and matched performance decline",last:bad.at(-1).week}:null;
  const confidence=learning||!latest?"unobserved":good.length>=4?"established observation":"provisional";
  const recommendation=p?.muscles[m]==="exclude"?"Direct training excluded; secondary loading still matters.":latest?.concern||latest?.repeatedLocal?"Reduce local loading and effort; review spacing.":latest?.sore>=3||latest?.severe>=2?"Hold progression; review local recovery and spacing.":good.length?"Keep the productive dose while performance improves.":"Collect comparable performance and recovery; no extra work required.";
  const dates=[...new Set(rows.filter(h=>h.x.muscle===m&&!h.adapted&&!h.pain&&!h.support&&h.date>=shiftDate(date,-56)).map(h=>h.date))],gaps=dates.slice(1).map((d,i)=>(Date.parse(d)-Date.parse(dates[i]))/86400000);
  return [m,{evidence:{productiveWeeks:good.length,concernWeeks:bad.length,matchedPairs:recent.reduce((n,o)=>n+o.pairs,0),windowDays:56},muscle:m,direct,equivalent,lastDirect:latest?.direct??null,target:anchor?targets[m]:null,mv:null,mev:null,mav:null,mrv:null,productiveRange:learning?null:productiveRange,recoveryCeiling:learning?null:ceiling,confidence,exposureDays:[...new Set((latest?.records||[]).map(h=>new Date(h.date+"T12:00:00Z").getUTCDay()))],localConcern:!!latest?.concern||!!latest?.repeatedLocal,recurring:latest?.sore>=3||latest?.severe>=2,observedWeeks:recent.length,lastObserved:latest?.week??null,recommendation,spacing:gaps.length>=3?{...spacingEvidence(rows.filter(h=>h.date>=shiftDate(date,-56)),[...checkDays.values()],m),min:Math.min(...gaps),max:Math.max(...gaps),context:"Observed direct-exposure gaps, not a universal recovery interval."}:null}];
 }));
 const latestDecision=ledger.at(-1),trialMuscles=[...new Set([...(anchor?.volumeTrials?.week===start?anchor.volumeTrials.muscles:[]),...(latestDecision?.effective===start?Object.entries(latestDecision.changes).filter(([,v])=>v>0).map(([m])=>m):[])])];
 const lastOutcome=outcomes.at(-1),nextTargets=p?Object.fromEntries(muscles.map(m=>[m,p.muscles[m]==="exclude"?0:Math.min(targets[m]??baseline.targets[m],lastOutcome?.groups?.[m]?.sustainableDose??baseline.targets[m])])):{},priorities=p?muscles.filter(m=>p.muscles[m]==="priority"):[],nextBlock={startingTargets:nextTargets,priorities,source:lastOutcome?"Last reviewed block plus current constraints":"Current conservative starting programme",note:"Keep productive movements and your chosen priorities. Review poorly recovered muscles before increasing their dose; no automatic priority changes."};
 const notes={baseline:"Introduction: one calendar week. Keep training manageable while practising technique and feedback.",build:"Periodised build phase: progress reps, load, effort or sets when your evidence supports it; keep recovery in view.",hold:"Hold workload and review evidence; missing recovery is not proof of readiness.",recovery:recoveryKind==="planned"?"Deload: complete and log lighter strength work before moving to the next block.":"Systemic recovery: use lighter work or rest as needed, then review recovery before returning.",reentry:"Return conservatively after a gap or recovery phase; preserve prior learning."};
 const effortReady=new Set(rows.filter(h=>h.date>=shiftDate(date,-28)&&!h.adapted&&!h.support&&!h.pain&&h.complete!==false&&h.sets.every(s=>knownRir(s)&&Number(s.rir)>=2&&Number(s.rir)<=4)).map(h=>h.date)).size>=3;
 return {version:2,nextBlock,trialMuscles,induction,cycleStart,mainLiftStart,buildWeeks,recoveryKind,recoveryWeeks,baseLength:length,length:Math.min(8,length+Math.min(2,(p?.blockEvents||[]).filter(e=>e.action==="extend"&&e.cycleStart===cycleStart&&e.date<=date).length)),lastWeek,lastPoor,effortReady,phase,number,week:learning?Math.floor(induction.elapsed/7)+1:buildWeeks+1,activeWeeks,factor:phase==="recovery"?.65:phase==="reentry"?.75:1,anchor:first?weekStart(first):start,first,learning,phaseStart,nextReview:shiftDate(start,7),note:notes[phase],groups,ledger,transitions,outcomes,targets,future:[{block:number,goal:p?.goal||"balanced",action:phase==="recovery"?"Recover first, then return at a sustainable dose.":"Retain tolerated volume and progress performance within your current goal."},{block:number+1,goal:p?.goal||"balanced",action:"Review block outcomes, available time and recovery; keep productive exercises. Priority changes need your approval."},{block:number+2,goal:p?.goal||"balanced",action:"Reassess your goals after the next block; a maintenance phase is an option if workload or recovery needs it."}],normalDays:[...checkDays.values()].filter(c=>c.date>=shiftDate(start,-7)&&c.level==="normal").length};
}
function effortPolicy(p,b,x=null){
 if(x?.adapted||x?.support||["recovery","reentry"].includes(b.phase))return {min:4,max:5,note:"Lighter work: keep at least four good repetitions in reserve."};
 if(b.learning||!b.effortReady||b.phase!=="build")return {min:3,max:4,note:"Establish repeatable effort with three to four repetitions in reserve."};
 // RP public principle: progress proximity to failure through accumulation.
 // This interpolation and the non-failure floor are FORGE implementation choices.
 const hardWeeks=Math.max(2,(b.length||5)-1),week=Math.min(hardWeeks-1,Math.max(0,b.buildWeeks||0)),floor=p.experience==="new"||p.goal==="fitness"||x?.volumeTrial||x?.frequencyTrial?2:1;
 const reserve=Math.max(floor,3-Math.floor(2*week/(hardWeeks-1)));
 return {min:reserve,max:reserve+1,note:reserve===1?"Late accumulation: one to two good repetitions in reserve if technique and recovery remain sound. Failure is not required.":"Accumulation effort: "+reserve+"–"+(reserve+1)+" good repetitions in reserve. Follow performance and recovery, not the calendar alone."};
}

function trainingBlock(history=[],checks=[],date,sessions=[],p=null,gym=null){return periodisation(history,checks,date,sessions,p,gym,false)}
function cardioSettingField(type){
 if(/treadmill/i.test(type))return "incline";
 return /bike|cycle|row|step|stair|elliptical|cross trainer/i.test(type)?"resistance":null;
}
function comparableCardioSettings(h){
 const recorded=k=>h[k]!=null&&String(h[k]).trim()!==""&&Number.isFinite(Number(h[k]));
 const field=cardioSettingField(h.type);return !field||recorded(field);
}
function cardioComparison(history,type){
 const list=history.filter(h=>h.type===type&&Number(h.minutes)>0).sort((a,b)=>a.date.localeCompare(b.date));
 const same=(a,b)=>(a.gymId||"main")===(b.gymId||"main")&&(a.format||"steady")===(b.format||"steady")&&["steady","recovery"].includes(a.format||"steady")&&comparableCardioSettings(a)&&comparableCardioSettings(b)&&a.effort===b.effort&&["moderate","easy"].includes(a.effort)&&Math.abs(Number(a.minutes)-Number(b.minutes))<=Math.max(2,Number(b.minutes)*.1)&&["incline","resistance"].every(k=>String(a[k]??"")===String(b[k]??""));
 const last=list.at(-1),previous=last?list.slice(0,-1).reverse().find(h=>same(last,h)&&h.date!==last.date)??null:null;
 const speed=x=>x&&Number(x.distance)>0?Number(x.distance)*60/Number(x.minutes):x&&Number(x.speed)>0?Number(x.speed):null;
 const a=speed(last),b=speed(previous);
 return {count:list.length,minutes:list.reduce((n,h)=>n+Number(h.minutes),0),last,previous,paceChange:a!==null&&b!==null?(a/b-1)*100:null,hrChange:last&&previous&&Number(last.hr)>0&&Number(previous.hr)>0?Number(last.hr)-Number(previous.hr):null};
}
function personalBests(history,id){
 const work=history.filter(h=>h.id===id).flatMap(h=>(h.sets||[]).filter(s=>s.done&&!s.warm).map(s=>({...s,date:h.date})));
 const exercise=library.find(v=>v.id===id);
 const heaviest=work.reduce((a,b)=>!a||loadDelta(exercise,b.weight,a.weight)>0||Number(b.weight)===Number(a.weight)&&Number(b.reps)>Number(a.reps)?b:a,null);
 const maxReps=work.reduce((a,b)=>!a||Number(b.reps)>Number(a.reps)?b:a,null);
 return {heaviest,maxReps,records:work.length};
}

// Weight trends use weekly mean weights from at least three distinct days per week.
// No automatic calorie targets or body-fat estimates.
function weightReview(history=[],date){
 const start=weekStart(date);if(!start)return null;
 const a=shiftDate(start,-7),b=shiftDate(start,-14);
 const daily=new Map();for(const h of history)if(Number(h.kg)>=30&&Number(h.kg)<=350&&h.date<start)daily.set(h.date,Number(h.kg));
 const values=(lo,hi)=>[...daily].filter(([d])=>d>=lo&&d<hi).map(([,v])=>v);
 const recent=values(a,start),prior=values(b,a);
 if(recent.length<3||prior.length<3)return {status:"baseline",note:"At least three weigh-ins on separate days in each of two completed weeks are needed for a comparison."};
 const mean=v=>v.reduce((n,x)=>n+x,0)/v.length,now=mean(recent),old=mean(prior),change=now-old,pct=change/old*100;
 return {status:"trend",recent:now,prior:old,change,pct,note:Math.abs(pct)>1?"A large short-term change may reflect fluid changes. Avoid reacting to one week; seek advice for unexpected persistent changes.":"Review the trend alongside training performance and recovery, rather than judging individual weigh-ins."};
}
function goalGuidance(p){return {balanced:"Build strength and aerobic fitness with a repeatable routine.",strength:"Prioritise controlled compound movements and adequate rest. No maximal lifts required.",muscle:"Prioritise consistent working sets and controlled repetitions, with gradual progression.",fitness:"Use manageable strength volume and regular conversational cardio."}[p.goal||"balanced"]||"Build a repeatable routine."}
function sessionSummary(entries=[],cardio=null,replaced=[]){
 const sets=entries.flatMap(x=>x.sets||[]),planned=sets.filter(s=>!s.warm).length,done=sets.filter(s=>!s.warm&&s.done).length;
 const prior=replaced.flatMap(x=>x.sets||[]).filter(s=>!s.warm&&s.done).length;
 return {planned:planned+prior,done:done+prior,exercises:entries.length,finished:entries.filter(x=>x.sets.some(s=>!s.warm)&&x.sets.filter(s=>!s.warm).every(s=>s.done)).length,cardioDone:cardio?.status==="completed",cardioPlanned:!!(cardio?.plan?.type||cardio?.plan?.onDay)};
}

// Local muscle flags combine reported soreness with recent hard sets.
// These are coaching prompts, not measured recovery percentages.
function muscleRecovery(history,date,sore=[],ratings){
 const out=Object.fromEntries(muscles.map(m=>[m,{level:"normal",hard:0,note:"No specific recovery concern recorded."}]));
 if(date){
 const since=shiftDate(date,-1);
 for(const h of history){if(h.date<since||h.date>date)continue;const x=library.find(v=>v.id===h.id);if(!x)continue;
 const hard=(h.sets||[]).filter(s=>s.done&&!s.warm&&s.rir!==""&&s.rir!=null&&Number(s.rir)<=1).length;
 out[x.muscle].hard+=hard;for(const m of secondary(x))out[m].hard+=hard*.5;
 }}
 for(const m of muscles){let x=out[m],v=sorenessRating({muscleSoreness:ratings},m);x.soreness=v;if(v>=7){x.level="avoid";x.note="Severe reported soreness ("+v+"/10): avoid loading this muscle."}else if(v>=4||sore.includes(m)||x.hard>=5){x.level="caution";x.note=v>=4?"Reported soreness ("+v+"/10): reduce effort.":sore.includes(m)?"Reported local soreness: reduce effort or skip if uncomfortable.":"Several recent hard sets: use conservative effort."}}
 return out;
}
function programmeCoverage(p,planner=plan){
 const schedules=planner===plan?weeklyPlan(p).map(row=>row.items):p.days.map(d=>planner(p,d)),all=schedules.flat(),out=Object.fromEntries(muscles.map(m=>[m,{sets:0,days:0}]));
 for(const m of muscles){out[m].sets=all.filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0);out[m].days=schedules.filter(day=>day.some(x=>x.muscle===m)).length}
 return out;
}
function adaptedPlan(p,day,history=[],check={},recent=[],date=null,checks=[],gymId="main",sessions=[],policy=null,overrideBase=null){
 if(date)history=history.filter(h=>h.date<=date).slice().sort((a,b)=>a.date.localeCompare(b.date));
 const latest=new Map();for(const h of history)latest.set(h.id,h);
 const blocked=[...latest.values()].filter(h=>h.pain).map(h=>h.id);
 const safe={...p,unavailable:[...new Set([...(p.unavailable||[]),...blocked])]};
 const r=readiness(check,recent);
 if(r.level==="rest")return [];
 const block=policy||(date?periodisation(history,checks,date,sessions,p,gymId):{phase:"build",factor:1});
 const local=gymId===null?history:history.filter(h=>(h.gymId||"main")===gymId||h.cleared||h.pain).map(h=>(h.gymId||"main")===gymId||h.cleared?h:{...h,sets:[]});const muscleFlags=check.forecast?{}:muscleRecovery(history,date,check.soreMuscles||[],check.muscleSoreness);
 const review=recentSessionFeedback(sessions,day,date);
 const profile=date?longTermProfile(history,sessions,checks,[],date,gymId||"main"):null;
 const base=overrideBase===null?reviewedPlan(safe,day,history,checks,date,sessions,gymId,block):overrideBase.filter(x=>eligible(safe,x));
 const items=base.filter(x=>check.forecast||exerciseSoreness(x,check)<7).map(x=>{const t=target(x,local,r.level==="reduced"?"poor":"good");
 const muscle=[x.muscle,...secondary(x)].map(m=>muscleFlags[m]).find(m=>m?.level==="caution")||muscleFlags[x.muscle];
 const early=date?earlyFeedback(x,local,date):{delta:0,note:""};
 const plateau=date?plateauEvidence(x,history,date,gymId||"main",checks):{status:"learning"};
 const stalled=["plateau","declining"].includes(plateau.status);
 const repeatedLocal=[x.muscle,...secondary(x)].some(m=>block.groups?.[m]?.recurring);
 const down=repeatedLocal||r.level==="reduced"||t.status==="decline"||["recovery","reentry"].includes(block.phase)||plateau.status==="declining"&&plateau.reason==="recovery"||muscle?.level==="caution"||early.delta<0||review.reduce;
 return sorenessPrescription({...x,rest:date?Math.max(restRecommendation(x,history,date,gymId||"main"),plateau.reason==="rest"?Math.min(300,(x.rest||90)+30):0):x.rest,sets:down?Math.min(x.sets,Math.max(1,Math.ceil((x.sets-(x.volumeAdjustment||0))*(block.phase==="reentry"?.75:.65)))):Math.max(1,x.sets-(x.volumeAdjustment>0&&profile?.groups[x.muscle]?.caution?1:0)),rir:effortPolicy(p,block,{...x,adapted:down}).min,adapted:down,recoveryReason:muscle?.level==="caution"?muscle.note:review.reduce?review.note:stalled?plateau.note:repeatedLocal?"Repeated local soreness: reduce affected primary and secondary loading.":early.delta<0?early.note:effortPolicy(p,block,{...x,adapted:down}).note},check,x.sets);
 });
 const budget=p.dateMinutes?.[date]??p.weekdayMinutes?.[scheduledDay(date)];
 return applyWeightsFeedback(items,sessions,budget?{...p,minutes:budget}:p,date,gymId||"main",day,null,!block.learning&&block.phase==="build"&&r.level==="normal");
}
// Recompute outstanding exercise slots from logged origin identity and current recovery.
// Forecasts never constitute recovery clearance.
function adaptiveWeek(p,schedule,history=[],checks=[],date,sessions=[],gym="main",policy=null,check={},recent=[],catchUpDay=null){
 if(!validDate(date)||!schedule||schedule.week!==weekStart(date))return [];
 const block=policy||periodisation(history,checks,date,sessions,p,gym);
 const localCheck=validSorenessRatings(check.muscleSoreness);
 const ready=readiness(check,recent),week=schedule.week,working=history.filter(h=>h.date>=week&&h.date<=date&&workSets(h).length);
 const latest=new Map();history.filter(h=>h.date<=date).slice().sort((a,b)=>a.date.localeCompare(b.date)).forEach(h=>latest.set(h.id,h));
 const safe={...p,unavailable:[...new Set([...(p.unavailable||[]),...[...latest.values()].filter(h=>h.pain).map(h=>h.id)])]};
 const base=reviewedWeek(safe,history,checks,date,sessions,gym,block);
 const slots=schedule.entries.slice().sort((a,b)=>a.date.localeCompare(b.date)),done=templateCompletions(schedule,sessions,history,date);
 const loggedOrigins=new Set(working.filter(h=>typeof h.adaptiveOrigin==="string").map(h=>h.adaptiveOrigin));
 const rows=[],catchup=[],deferred=[],pastCheck=d=>checks.find(c=>c.date===d);
 const groups=x=>[x.muscle,...secondary(x)];
 const key=(slot,x)=>week+":"+slot.day+":"+(x.weeklyTemplateId||x.id);
 const budget=Math.max(15,Math.min(120,Number(p.minutes)||45));
 const fits=(items,x)=>items.length<8&&!items.some(y=>y.id===x.id)&&sessionDuration([...items,x]).strength<=budget;
 const dateGap=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/86400000;
 const actualByDate=new Map();
 const actualOn=d=>{
  if(!actualByDate.has(d))actualByDate.set(d,history.filter(h=>h.date===d&&workSets(h).length).map(h=>library.find(x=>x.id===h.id)).filter(Boolean));
  return actualByDate.get(d);
 };
 const overlaps=(x,y)=>groups(x).includes(y.muscle)||groups(y).includes(x.muscle);
 const recentDirect=(x,d)=>actualOn(shiftDate(d,-1)).some(y=>overlaps(x,y));
 const hasTracked=d=>working.some(h=>h.date===d&&typeof h.adaptiveOrigin==="string");
 const canDefer=(slot,x)=>{
  const c=pastCheck(slot.date),actual=done.get(slot.day);
  return slot.date<date&&!slot.light&&validSorenessRatings(c?.muscleSoreness)&&readiness(c,[]).level==="normal"&&exerciseSoreness(x,c)>=7&&(!actual||actual===slot.date&&hasTracked(actual))&&(!actualOn(slot.date).length||hasTracked(slot.date));
 };
 for(const slot of slots){
  const template=slot.workoutDay??slot.day;
  const items=(base.find(r=>r.day===template)?.items||[]).map(x=>({...x,adaptiveOrigin:key(slot,x),adaptiveSourceDay:template,adaptiveSourceDate:slot.date}));
  const pending=items.filter(x=>!loggedOrigins.has(x.adaptiveOrigin));
  if(slot.date<date||done.has(slot.day)){
   for(const x of pending)if(canDefer(slot,x))deferred.push(x);
   if(slot.date<date&&!done.has(slot.day))catchup.push({...slot,items:pending});
  }else rows.push({...slot,items:pending});
 }
 const current=rows.find(r=>r.date===date);
 if(current&&localCheck&&!["recovery","reentry"].includes(block.phase)&&!current.light&&ready.level==="normal"){
  const removed=current.items.filter(x=>exerciseSoreness(x,check)>=7);
  current.items=current.items.filter(x=>exerciseSoreness(x,check)<7);
  const flags=muscleRecovery(history,date,check.soreMuscles||[],check.muscleSoreness);
  const healthy=x=>exerciseSoreness(x,check)<4&&groups(x).every(m=>flags[m]?.level==="normal");
  const spaced=(x,row,donor=null)=>!recentDirect(x,row.date)&&!rows.some(r=>r!==row&&dateGap(r.date,row.date)===1&&r.items.some(y=>!(r===donor&&y===x)&&overlaps(x,y)));
  const adjusted=(x,note)=>({...x,adaptiveMoved:true,recoveryReason:note});
  const pending=[];
  for(const x of deferred){
   if(healthy(x)&&spaced(x,current)&&fits(current.items,x))current.items.push(adjusted(x,"Previously postponed work: today's recovery supports returning."));
   else pending.push(x);
  }
  for(const x of removed){
   if(sorenessRating(check,x.muscle)<4){
    const used=new Set([...rows.flatMap(r=>r.items.map(y=>y.id)),...working.map(h=>h.id),...removed.map(y=>y.id)]);
    const choices=library.filter(y=>y.muscle===x.muscle&&eligible(safe,y)&&!used.has(y.id)&&healthy(y))
     .sort((a,b)=>Number(b.movement===x.movement)-Number(a.movement===x.movement)||rank(p,b)-rank(p,a));
    const substitute=choices.map(y=>{const [min,max]=repRange(p,y);return {...y,sets:x.sets,min,max,volumeTrial:x.volumeTrial,frequencyTrial:x.frequencyTrial,adaptiveOrigin:x.adaptiveOrigin,adaptiveSourceDay:x.adaptiveSourceDay,adaptiveSourceDate:x.adaptiveSourceDate};})
     .find(y=>fits(current.items,y)&&!recentDirect(y,date));
    if(substitute){current.items.push(adjusted(substitute,"Same target muscle, temporary alternative to avoid a sore assisting muscle."));continue;}
   }
   const candidates=rows.filter(r=>r.date>date&&!r.light).flatMap(row=>row.items.map((item,i)=>({row,item,i}))).filter(c=>healthy(c.item)&&spaced(c.item,current,c.row)&&fits(current.items,c.item));
   candidates.sort((a,b)=>Math.abs(a.item.sets-x.sets)-Math.abs(b.item.sets-x.sets)||a.row.date.localeCompare(b.row.date)||Number(p.muscles[b.item.muscle]==="priority")-Number(p.muscles[a.item.muscle]==="priority"));
   const chosen=candidates[0];
   if(chosen){
    chosen.row.items.splice(chosen.i,1);
    current.items.push(adjusted(chosen.item,"Moved forward from "+chosen.row.date+" while a working muscle recovers."));
   }
   pending.push(x);
  }
  for(const x of pending){
   const severe=exerciseSoreness(x,check)>=7;
   const candidate=rows.filter(r=>r.date>date&&!r.light&&(!severe||dateGap(r.date,date)>=2)&&spaced(x,r)&&fits(r.items,x)).sort((a,b)=>a.date.localeCompare(b.date))[0];
   if(candidate)candidate.items.push(adjusted(x,"Provisional postponed work: confirm recovery on the day."));
  }
  // Add at most one direct set per calendar week, with positive recovery and effort
  // evidence. Never stack this trial on top of an existing weekly volume increase.
  const priorBonus=working.some(h=>h.adaptiveBonus===true);
  const trialAlready=(block.trialMuscles||[]).length>0||rows.some(r=>r.items.some(x=>x.volumeTrial));
  const historical=history.filter(h=>h.date<date&&h.date>=shiftDate(date,-28)&&workSets(h).length);
  const rated=[...new Map([...checks.filter(c=>c.date<date&&c.date>=shiftDate(date,-5)),{...check,date}].filter(c=>validSorenessRatings(c.muscleSoreness)).map(c=>[c.date,c])).values()];
  const goodHistory=h=>(h.gymId||"main")===gym&&!h.pain&&!h.adapted&&!h.support&&h.complete!==false&&["easy","right"].includes(h.feedback)&&h.restFeedback==="right"&&workSets(h).every(s=>knownRir(s)&&Number(s.rir)>=2&&Number(s.rir)<=4);
  if(!block.learning&&block.phase==="build"&&!priorBonus&&!trialAlready&&rated.length>=3&&rated.every(c=>readiness(c,[]).level==="normal")&&p.goal!=="fitness"&&removed.length===0&&deferred.length===0&&!current.items.some(x=>x.adaptiveMoved)&&current.items.length){
   const planned=rows.flatMap(r=>r.items),actual=muscleLoad(working);
   const count=(m,items)=>items.reduce((n,x)=>n+(x.muscle===m?x.sets:secondary(x).includes(m)?x.sets*.5:0),0);
   const under=muscles.filter(m=>["develop","priority"].includes(p.muscles[m])&&actual[m].direct+planned.filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0)<6&&actual[m].equivalent+count(m,planned)<8&&!block.groups?.[m]?.recurring&&!block.groups?.[m]?.localConcern);
   under.sort((a,b)=>Number(p.muscles[b]==="priority")-Number(p.muscles[a]==="priority")||actual[a].equivalent+count(a,planned)-actual[b].equivalent-count(b,planned));
   outer:for(const m of under){
    const exposures=historical.filter(h=>{const x=library.find(y=>y.id===h.id);return x&&groups(x).includes(m)});
    if(new Set(exposures.filter(goodHistory).map(h=>h.date)).size<2||exposures.some(h=>h.date>=shiftDate(date,-14)&&(h.pain||h.feedback==="too-hard"||h.adapted)))continue;
    const comparable=[...new Set(exposures.map(h=>h.id))].map(id=>library.find(x=>x.id===id)).filter(Boolean);
    if(comparable.some(x=>plateauEvidence(x,history,date,gym,checks).status==="declining"))continue;
    const choices=library.filter(x=>x.muscle===m&&isolation(x)&&eligible(safe,x)&&!planned.some(y=>y.id===x.id)&&!working.some(h=>h.id===x.id)).sort((a,b)=>rank(p,b)-rank(p,a));
    for(const x of choices){
     if(!healthy(x)||!spaced(x,current)||groups(x).some(g=>rated.some(c=>sorenessRating(c,g)>2)))continue;
     if(groups(x).some(g=>actual[g].equivalent+count(g,planned)+(g===m?1:.5)>8))continue;
     const [min,max]=repRange(p,x),item={...x,min,max,sets:1,volumeTrial:true,adaptiveBonus:true,adaptiveOrigin:week+":bonus:"+m,adaptiveSourceDate:date,adaptiveSourceDay:current.workoutDay??current.day,recoveryReason:"One controlled extra set for a lower-volume muscle with repeated good recovery and logged spare capacity."};
     if(!fits(current.items,item)){
      // Make room for an earned trial by releasing optional later rehearsals.
      // Keep the first lift's warm-up, working sets and rest prescription.
      const adjusted=current.items.slice();
      for(let i=adjusted.length-1;i>0&&!fits(adjusted,item);i--){
       if(adjusted[i].rampSets)adjusted[i]={...adjusted[i],rampSets:0};
      }
      if(!fits(adjusted,item))continue;
      current.items=adjusted;
     }
     current.items.push(item);break outer;
    }
   }
  }
 }
 const output=catchUpDay===null?rows:catchup.filter(row=>row.day===catchUpDay).map(row=>({...row,catchup:true}));
 // A changed gym, unavailable exercise or custom session may change origin IDs.
 // Actual logged sets always consume the week's dose, even if a slot was renamed.
 // One earned extra set is separate from the normal allocated target.
 const actual=muscleLoad(working);
 // A deliberate replacement can repeat a workout in a week. Allocate its own
 // prescribed sets while keeping the normal recovery and logged-volume checks.
 const baseItems=slots.some(s=>s.workoutDay!==undefined)
  ?slots.filter(s=>s.date>=date||done.has(s.day)).flatMap(s=>base.find(r=>r.day===(s.workoutDay??s.day))?.items||[])
  :base.flatMap(r=>r.items);
 const remaining=Object.fromEntries(muscles.map(m=>[m,Math.max(0,baseItems.filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0)+(working.some(h=>h.adaptiveBonus===true&&library.find(x=>x.id===h.id)?.muscle===m)||output.some(r=>r.items.some(x=>x.muscle===m&&x.adaptiveBonus))?1:0)-actual[m].direct)]));
 for(const row of output.sort((a,b)=>a.date.localeCompare(b.date))){
  row.items=row.items.flatMap(x=>{
   const sets=Math.min(x.sets,remaining[x.muscle]);remaining[x.muscle]-=sets;
   return sets>0?[sets===x.sets?x:{...x,sets,adaptiveMoved:true,recoveryReason:"Adjusted remaining weekly dose to account for working sets already logged."}]:[];
  });
 }
 return output.map(row=>{
  const forToday=row.date===date||row.catchup===true;
  const items=adaptedPlan(safe,row.workoutDay??row.day,history,forToday?check:{forecast:true},forToday?recent:[],date,checks,gym,sessions,block,row.items).map(x=>({...x,recoveryReason:(x.adaptiveMoved||x.adaptiveBonus)&&!x.adapted?row.items.find(y=>y.adaptiveOrigin===x.adaptiveOrigin)?.recoveryReason||x.recoveryReason:x.recoveryReason,rir:x.adaptiveBonus?Math.max(3,x.rir||3):x.rir}));
  return {...row,items:orderProgramme(p,items)};
 });
}

const cues={
 "horizontal-press":"Set handles near mid-chest. Keep feet stable and wrists stacked. Press smoothly without bouncing.",
 "incline-press":"Use a comfortable incline. Keep shoulders controlled and avoid arching excessively.",
 "decline-press":"Use a secure setup. Lower under control; stop before uncomfortable shoulder range.",
 "chest-fly":"Keep a slight elbow bend. Move through a comfortable arc without forcing the stretch.",
 "horizontal-pull":"Keep torso steady. Pull elbows back without jerking or excessive leaning.",
 "vertical-pull":"Pull elbows down towards the ribs. Avoid swinging or pulling behind the neck.",
 "lat-isolation":"Keep elbows softly bent. Move through the shoulders without forcing the lower back to arch.",
 "overhead-press":"Brace the trunk and press through a comfortable range. Avoid excessive back arch.",
 "lateral-raise":"Raise arms in a comfortable plane with soft elbows. Avoid swinging or shrugging.",
 "rear-delt":"Keep torso stable; move arms out and back without momentum.",
 "front-raise":"Lift smoothly in a comfortable range; avoid leaning backward.",
 "curl":"Keep elbows controlled and avoid swinging your torso. Lower the load slowly.",
 "neutral-curl":"Keep wrists neutral where appropriate and avoid momentum.",
 "pushdown":"Keep elbows close to your sides. Extend under control without rocking.",
 "lengthened-extension":"Keep the upper arm steady and use a comfortable elbow and shoulder range.",
 "triceps-press":"Use a comfortable grip and controlled elbow path. Avoid painful depth.",
 "knee-dominant":"Keep feet stable and knees tracking comfortably. Control depth and avoid bouncing.",
 "single-leg":"Use a stable stance or support. Control the lowering phase and keep balance.",
 "knee-extension":"Align the machine pivot with the knee where adjustable. Move smoothly within a comfortable range.",
 "knee-flexion":"Set pads securely and keep hips stable. Curl without jerking.",
 "hip-hinge":"Hinge at the hips with a controlled trunk position. Use a comfortable range without rounding under load.",
 "hip-extension":"Drive through the hips without overextending your lower back.",
 "hip-abduction":"Keep pelvis stable and avoid using momentum.",
 "standing-calf":"Rise through the forefoot smoothly, then lower under control.",
 "seated-calf":"Set pads comfortably and move through a controlled ankle range.",
 "trunk-flexion":"Move deliberately through a comfortable range; avoid pulling on the neck.",
 "rotation":"Use a light load and controlled movement. Avoid sudden twisting.",
 "stability":"Maintain a comfortable stable trunk position and breathe normally.",
 "forearm":"Use light controlled resistance. Keep the wrist movement within a comfortable range."
};
function guidance(x){return cues[x.movement||movement(x)]||"Use controlled repetitions through a comfortable range. Stop if painful."}

const measurementFields=["Waist","Hips","Chest","Upper arm","Thigh"];
function measurementTrend(records,key){
 const a=records.filter(x=>Number(x.values?.[key])>=10&&Number(x.values?.[key])<=300).sort((a,b)=>a.date.localeCompare(b.date));
 if(!a.length)return {count:0};
 return {count:a.length,first:Number(a[0].values[key]),latest:Number(a.at(-1).values[key]),change:Number(a.at(-1).values[key])-Number(a[0].values[key]),dates:[a[0].date,a.at(-1).date]};
}
const sportsResearch=[{"author":"Helms, Aragon & Fitschen (2014)","topic":"Bodybuilding nutrition and muscle retention; contest preparation is not a general prescription.","url":"https://pubmed.ncbi.nlm.nih.gov/24864135/"},{"author":"Jäger et al. (2017), ISSN","topic":"Protein intake for healthy exercising adults, meal distribution and training adaptation.","url":"https://pubmed.ncbi.nlm.nih.gov/28642676/"},{"author":"Morton et al. (2018)","topic":"Protein supplementation and resistance-training adaptation; diminishing returns.","url":"https://pubmed.ncbi.nlm.nih.gov/28698222/"},{"author":"Trexler, Smith-Ryan & Norton (2014)","topic":"Energy expenditure adaptation during athletic weight loss.","url":"https://pubmed.ncbi.nlm.nih.gov/24571926/"},{"author":"Garthe et al. (2011)","topic":"Gradual rather than rapid weight loss in elite athletes; limited generalisability.","url":"https://pubmed.ncbi.nlm.nih.gov/21558571/"},{"author":"Schoenfeld & Aragon (2018)","topic":"Nutrient timing in context of daily nutrition.","url":"https://pubmed.ncbi.nlm.nih.gov/30702982/"},{"author":"Schoenfeld et al. (2021)","topic":"Repetition continuum, muscle growth and maximal strength.","url":"https://pubmed.ncbi.nlm.nih.gov/33671664/"},{"author":"Grgic et al. (2022)","topic":"Resistance training to failure versus non-failure.","url":"https://pubmed.ncbi.nlm.nih.gov/33497853/"}];
function lifestyleReview(p,weights,habits,checks,date){
 const trend=weightReview(weights,date),start=weekStart(date),since=shiftDate(start,-7);
 const logs=habits.filter(x=>x.date>=since&&x.date<start);
 const fatigue=checks.filter(x=>x.date>=since&&x.date<start&&["reduced","rest"].includes(x.level)).length;
 let actions=[],evidence=[];
 function add(message,refs){actions.push(message);evidence.push(refs)}
 if(fatigue>=2)add("Repeated poor recovery: prioritise sufficient food, carbohydrate to support training, regular protein-containing meals and recovery. Do not add cardio to compensate.","Helms; Trexler");
 if(logs.length>=3){
 const n=key=>logs.filter(x=>x[key]===true).length;
 if(n("protein")<logs.length/2)add("Make protein a regular part of meals. Total daily intake matters more than chasing a narrow post-workout window.","ISSN; Morton; Schoenfeld & Aragon");
 if(n("produce")<logs.length/2)add("Keep food variety and nutrient-rich foods in your routine alongside training fuel.","Helms");
 if(n("water")<logs.length/2)add("Keep fluids accessible during training and throughout your workday.","Practical coaching habit");
 }
 if(!actions.length)add("Maintain a repeatable nutrition routine with sufficient energy, regular protein-containing meals and carbohydrate to support training.","ISSN; Helms");
 if(p.weightGoal==="loss"&&trend?.status==="trend"){
 if(trend.pct < -1)add("A large weekly weight drop can include water and lean mass. Do not accelerate weight loss; prioritise adequate food and recovery, and seek professional advice if it persists.","Garthe; Helms; Trexler");
 else add("Compare completed-week weight trends with training performance and recovery. Energy expenditure can adapt over time; do not escalate restriction or cardio from a single week of data.","Trexler; Garthe");
 }
 return {trend,loggedDays:logs.length,actions,evidence};
}
function techniqueDetail(x){
 const n=x.name.toLowerCase(),m=x.movement,base=guidance(x);
 let setup=x.equipment==="Machine"?"Adjust the seat and pads to suit your body; start with light resistance.":x.equipment==="Cable"?"Set pulley height and attachment for this movement. Check the pin and clip.":x.equipment==="Smith"?"Set safety stops and check the bar path before loading.":x.equipment==="Barbell"?"Check collars and use suitable rack safeties or a spotter where needed.":x.equipment==="Bands"?"Inspect the band and secure the anchor; avoid its recoil path.":x.equipment==="Dumbbells"?"Choose a controllable pair or single dumbbell and a stable setup.":"Use a stable surface and any necessary secure supports.";
 let specific=/preacher/.test(n)?"Support the upper arms on the pad; avoid forcing the elbows into full extension.":/leg press/.test(n)?"Keep your pelvis against the pad and use a depth you can control without rounding the lower back.":/pulldown/.test(n)&&m==="vertical-pull"?"Set the thigh pad to prevent lifting off the seat; bring elbows down without swinging.":/hip thrust/.test(n)?"Secure the bench or machine pad; finish by extending the hips, not the lower back.":/lateral raise/.test(n)?"Lead with the elbows in a comfortable arm path; use a light enough load to avoid momentum.":/incline/.test(n)&&x.muscle==="Chest"?"Use a modest incline and a comfortable pressing or fly path.":/single arm|single leg/.test(n)?"Train both sides with controlled technique. Record load consistently per side.":"";
 return {setup,execution:base,specific,stop:"Stop if painful or if control is lost. Ask gym staff to demonstrate unfamiliar equipment."};
}

const feedbackOptions=["easy","right","too-hard"],sensationOptions=["none","mild","strong"];
function liveSetAdvice(x,step){
 const work=(x.sets||[]).filter(s=>s.done&&!s.warm),last=work.at(-1),remaining=(x.sets||[]).filter(s=>!s.done&&!s.warm).length,rest=x.rest||90;
 if(x.pain)return {status:"stop",note:"Stop this movement. Choose a pain-free alternative or finish the exercise.",rest,suggested:null};
 if(!last)return {status:"baseline",note:"Start with a controllable load. Log your actual reps and estimated repetitions in reserve (RIR).",rest,suggested:null};
 let w=Number(last.weight),reps=Number(last.reps),rir=last.rir===""||last.rir==null?null:Number(last.rir),inc=Number(step),valid=Number.isFinite(inc)&&inc>=.25&&inc<=50&&w>0;
 if(rir!==null&&(rir===0||rir<Math.max(1,x.rir||2)))return {status:"hard",note:"Closer to failure than planned. Rest longer; reduce load or stop if technique deteriorates.",rest:Math.min(300,rest+30),suggested:!x.adapted&&!x.support&&remaining&&valid&&inc<w&&inc/w<=.2?Math.round((w-inc)*100)/100:null};
 if(x.adapted||x.support)return {status:"light",note:"Keep this lighter session controlled; leave at least four reps in reserve.",rest,suggested:null};
 if(rir===null)return {status:"unknown",note:"Record RIR if you can. Keep the load steady until effort is clearer.",rest,suggested:null};
 if(reps>=x.max&&rir>=4)return {status:"easy",note:"Comfortably above the effort target. Keep good technique; consider a small increase if the next set remains manageable.",rest,suggested:remaining&&work.length>=2&&work.slice(-2).every(s=>Number(s.weight)===w&&Number(s.reps)>=x.max&&s.rir!==""&&s.rir!=null&&Number(s.rir)>=4)&&valid&&inc/w<=.1?Math.round((w+inc)*100)/100:null};
 if(reps<x.min)return {status:"below",note:"Below the rep range. Rest fully and consider a lighter load; don't force reps.",rest:Math.min(300,rest+30),suggested:null};
 return {status:"on-track",note:"Keep the next set controlled at a similar load. Stop before technique breaks down.",rest,suggested:null};
}
function earlyFeedback(x,history,date){
 const all=history.filter(h=>h.id===x.id&&h.date<=date);let clear=-1;for(let i=0;i<all.length;i++)if(all[i].cleared)clear=i;
 const records=all.slice(clear+1).filter(h=>h.date<date&&!h.support&&h.sets?.some(s=>s.done&&!s.warm));
 const last=records.at(-1);
 if(!last||last.pain||last.cleared)return {delta:0,note:""};
 const age=(Date.parse(date)-Date.parse(last.date))/86400000;
 if(age>21)return {delta:0,note:""};
 if(last.feedback==="too-hard")return {delta:-1,note:"Last exercise workload was too hard. Start with fewer sets."};
 const work=last.sets.filter(s=>s.done&&!s.warm);
 if(work.length&&work.every(s=>s.rir!==""&&s.rir!=null&&Number(s.rir)<=1&&Number(s.reps)<x.min))return {delta:-1,note:"Last workout was below the rep target at high effort. Reduce workload."};
 const prior=records.slice(0,-1).reverse().find(h=>h.date!==last.date);
 const easy=h=>h&&h.complete!==false&&!h.pain&&!h.adapted&&h.feedback==="easy"&&h.sets.filter(s=>s.done&&!s.warm).length>=x.sets&&h.sets.filter(s=>s.done&&!s.warm).every(s=>s.rir!==""&&s.rir!=null&&Number(s.rir)>=3&&Number(s.reps)>=x.min);
 if(prior&&Date.parse(last.date)-Date.parse(prior.date)<=21*86400000&&easy(last)&&easy(prior))return {delta:1,note:"Two recent workouts felt easy with adequate reserve. A small volume increase may be appropriate."};
 return {delta:0,note:last.feedback==="easy"?"Last workload felt easy. Confirm with performance before adding volume.":last.feedback==="right"?"Last workload felt appropriate. Build on that baseline.":""};
}

/* Individual coaching memory. All observations are local, evidence-limited and gym-specific. */
const workSets=h=>(h.sets||[]).filter(s=>s.done&&!s.warm);
const knownRir=s=>s.rir!==""&&s.rir!=null&&Number.isFinite(Number(s.rir));
function athleteProfile(history=[],sessions=[],checks=[],cardio=[],date,gym="main"){
 const cutoff=shiftDate(date,-42),recent=history.filter(h=>h.date>=cutoff&&h.date<=date),local=recent.filter(h=>(h.gymId||"main")===gym),groups={};
 const load=muscleLoad(recent.filter(h=>h.date>=shiftDate(date,-6)));
 for(const m of muscles){
  const records=local.filter(h=>library.find(x=>x.id===h.id)?.muscle===m&&workSets(h).length),normal=records.filter(h=>!h.pain&&!h.support&&!h.adapted),days=new Set(normal.map(h=>h.date)).size,sets=normal.flatMap(workSets),known=sets.filter(knownRir);
  const hard=known.filter(s=>Number(s.rir)<=1).length,feedback=records.filter(h=>h.feedback).slice(-4);
  groups[m]={days,sets:sets.length,known:known.length,hard,load:load[m],hardFeedback:feedback.filter(h=>h.feedback==="too-hard").length,confidence:days>=3&&known.length>=6?"established":days?"learning":"unobserved"};
 }
 const completed=sessions.filter(s=>s.date>=cutoff&&s.date<=date&&s.sets>0),reviews=completed.filter(s=>s.review).slice(-4),poor=checks.filter(c=>c.date>=shiftDate(date,-6)&&c.date<=date&&c.level!=="normal").length;
 return {groups,days:new Set(recent.filter(h=>workSets(h).length).map(h=>h.date)).size,workingSets:recent.flatMap(workSets).length,reviewCount:reviews.length,hardReviews:reviews.filter(s=>s.review.effort==="hard").length,poor,cardioSessions:cardio.filter(c=>c.date>=cutoff&&c.date<=date).length};
}

/* Long-term profile: local, logged evidence only. */
function longTermProfile(history=[],sessions=[],checks=[],cardio=[],date,gym="main"){
 const within=(h,n)=>h&&typeof h.date==="string"&&h.date<=date&&h.date>=shiftDate(date,-n+1);
 const order=(a,b)=>a.date.localeCompare(b.date);
 const distinct=a=>[...new Set(a.map(h=>h.date))].sort();
 const valid=s=>s.done&&!s.warm&&knownRir(s)&&Number(s.rir)>=0&&Number(s.rir)<=10&&Number(s.reps)>0&&s.weight!==""&&s.weight!=null&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0;
 const recent=history.filter(h=>within(h,180)).sort(order),local=recent.filter(h=>(h.gymId||"main")===gym);
 const strengthDays=distinct(recent.filter(h=>workSets(h).length));
 const groups=Object.fromEntries(muscles.map(m=>[m,{days:0,comparisons:0,up:0,down:0,flat:0,hardDays:0,confidence:"unobserved",caution:false}]));
 const dates=Object.fromEntries(muscles.map(m=>[m,new Set()])),hard=Object.fromEntries(muscles.map(m=>[m,new Set()]));
 for(const id of new Set(local.map(h=>h.id))){
  const x=library.find(v=>v.id===id);if(!x)continue;
  const g=groups[x.muscle],clear=history.filter(h=>h.id===id&&h.cleared&&h.date<=date).map(h=>h.date).sort().at(-1);
  const records=local.filter(h=>h.id===id&&(!clear||h.date>clear)&&!h.pain&&!h.support&&!h.adapted&&workSets(h).length);
  for(const h of records){dates[x.muscle].add(h.date);if(within(h,28)&&h.feedback==="too-hard")hard[x.muscle].add(h.date)}
  const daily=[...new Map(records.filter(h=>workSets(h).some(valid)).map(h=>[h.date,h])).values()];
  for(let j=1;j<daily.length;j++){
   const change=compareWorkSets(x,daily[j-1],daily[j]);if(!change||change==="mixed")continue;
   g.comparisons++;g[change]++;
  }
 }
 for(const m of muscles){const g=groups[m];g.days=dates[m].size;g.hardDays=hard[m].size;g.confidence=g.comparisons>=4&&g.days>=5?"established":g.days?"learning":"unobserved";g.caution=g.hardDays>=2;}
 const reviews=sessions.filter(s=>within(s,42)&&s.sets>0&&s.review);
 const poorDays=distinct(checks.filter(c=>within(c,14)&&["reduced","rest"].includes(c.level))).length;
 const hardReviews=distinct(reviews.filter(s=>within(s,14)&&(s.review.effort==="hard"||s.review.feeling==="exhausted"))).length;
 const cardioDays=distinct(cardio.filter(c=>within(c,180)&&Number(c.minutes)>0));
 const cardioRecent=cardio.filter(c=>within(c,28)&&Number.isFinite(Number(c.minutes))&&Number(c.minutes)>0);
 const confidence=strengthDays.length>=12&&Object.values(groups).some(g=>g.confidence==="established")?"established":strengthDays.length?"learning":"unobserved";
 return {confidence,strengthDays:strengthDays.length,firstObserved:strengthDays[0]||null,spanDays:strengthDays.length?Math.round((Date.parse(date)-Date.parse(strengthDays[0]))/86400000)+1:0,groups,recovery:{reviewDays:distinct(reviews).length,poorDays,hardReviews,caution:poorDays>=3||hardReviews>=2},cardio:{days:cardioDays.length,recentDays:distinct(cardioRecent).length,recentMinutes:cardioRecent.reduce((n,h)=>n+Number(h.minutes),0)}};
}
function profileSummary(p){
 const established=Object.values(p.groups).filter(g=>g.confidence==="established").length;
 return (p.confidence==="unobserved"?"No strength history yet.":p.strengthDays+" strength days over "+p.spanDays+" days; "+established+" muscle groups have established comparable evidence.")+" "+p.cardio.days+" cardio days recorded in the last 180 days. "+(p.recovery.caution?"Recent recovery or workload feedback warrants caution before adding sets.":"No repeated recent recovery warning identified; continue gathering evidence.")+" Estimates are based on recorded sessions, not assumed fitness.";
}


/* Comparable evidence, not a diagnosis. Never prescribe more work merely because progress stalls. */
// Compare each corresponding working set. An unknown effort, changed set count
// or weight/rep trade-off leaves the exposure unclassified.
function compareWorkSets(x,older,newer,sameLoads=false){
 const before=workSets(older),after=workSets(newer);
 if(!before.length||before.length!==after.length||older.complete===false||newer.complete===false)return null;
 let up=false,down=false;
 for(let i=0;i<before.length;i++){
  const a=before[i],b=after[i];
  for(const set of [a,b]){
   if(set.weight===""||set.weight==null||!Number.isFinite(+set.weight)||+set.weight<0||+set.weight>1000||
      !Number.isInteger(+set.reps)||+set.reps<1||+set.reps>200||!knownRir(set)||+set.rir<0||+set.rir>10)return null;
  }
  if(Math.abs(Number(a.rir)-Number(b.rir))>1)return null;
  const load=loadDelta(x,b.weight,a.weight),reps=Number(b.reps)-Number(a.reps);
  if(sameLoads&&load!==0||load*reps<0)return null;
  if(load>0||reps>0)up=true;
  if(load<0||reps<0)down=true;
 }
 return up&&down?"mixed":up?"up":down?"down":"flat";
}
function plateauEvidence(x,history=[],date,gym="main",checks=[]){
 const all=history.filter(h=>h.id===x.id&&validDate(h.date)&&h.date<=date).sort((a,b)=>a.date.localeCompare(b.date));
 const clear=all.filter(h=>h.cleared).at(-1)?.date;
 if(all.at(-1)?.pain)return {status:"pain",days:0,note:"Stop the painful movement; seek assessment if persistent."};
 const local=all.filter(h=>(h.gymId||"main")===gym&&h.date>=shiftDate(date,-56)&&h.complete!==false&&(!clear||h.date>clear)&&!h.pain&&!h.adapted&&!h.support&&workSets(h).length);
 const days=[...new Map(local.map(h=>[h.date,h])).values()].slice(-6);
 const tail=days.slice(-4),last=tail.at(-1);
 const unknown={status:"learning",days:days.length,note:"More comparable sessions with recorded effort are needed."};
 if(tail.length<4||tail[0].date>shiftDate(last.date,-14)||last.date<shiftDate(date,-14))return unknown;
 const changes=tail.slice(1).map((h,i)=>compareWorkSets(x,tail[i],h));
 if(changes.includes(null))return unknown;
 const baseline=compareWorkSets(x,tail[0],last);
 if(baseline===null)return unknown;
 const decline=baseline==="down"&&changes.every(v=>v==="down"||v==="flat");
 const stable=changes.every(v=>v==="flat")&&baseline==="flat";
 if(!stable&&!decline){
  const progressing=baseline==="up"&&changes.every(v=>v==="up"||v==="flat");
  return {status:progressing?"progressing":"mixed",days:tail.length,note:progressing?"Working sets are improving at comparable effort. Keep the movement.":"Working sets show mixed changes. More comparable sessions will clarify the trend."};
 }
 const poor=new Set(checks.filter(c=>c.date>=shiftDate(date,-14)&&c.date<=date&&["reduced","rest"].includes(c.level)).map(c=>c.date)).size;
 const hard=tail.filter(h=>h.feedback==="too-hard"||workSets(h).filter(knownRir).some(s=>Number(s.rir)<=1)).length;
 const short=tail.filter(h=>h.restFeedback==="short").length;
 const status=decline?"declining":"plateau";
 const reason=poor>=3||hard>=2?"recovery":short>=2?"rest":tail.every(h=>workSets(h).every(s=>Number(s.rir)>=3))?"reserve":"unclear";
 const note={recovery:"Repeated difficult sessions or poor recovery: hold progression and consider a lighter workload.",rest:"Repeated reports of insufficient rest: try 30 seconds more rest before changing load or volume.",reserve:"Reserve is consistently available: aim for one more controlled repetition within the prescribed range, not extra sets.",unclear:"Review technique, setup and rest; keep workload stable before changing the programme."}[reason];
 return {status,days:tail.length,reason,note};
}
function cardioTrend(history=[],type,date,gym="main"){
 const rows=history.filter(h=>h.type===type&&(h.gymId||"main")===gym&&h.date<=date&&h.date>=shiftDate(date,-84)&&Number(h.minutes)>=10&&["easy","moderate"].includes(h.effort)&&(!h.format||["steady","recovery"].includes(h.format))).sort((a,b)=>a.date.localeCompare(b.date));
 const last=rows.at(-1),unknown={status:"learning",days:0,note:"Log comparable steady sessions, effort and machine settings."};
 if(!last)return unknown;
 const num=(h,k)=>h[k]!==""&&h[k]!=null&&Number.isFinite(Number(h[k]))?Number(h[k]):null;
 const same=(a,b)=>a.effort===b.effort&&(a.format||"steady")===(b.format||"steady")&&Math.abs(Number(a.minutes)-Number(b.minutes))<=2&&["incline","resistance"].every(k=>num(a,k)===num(b,k));
 const comparable=[...new Map(rows.filter(h=>same(h,last)).map(h=>[h.date,h])).values()].slice(-6);
 const days=comparable.length;if(days<4)return {...unknown,days};
 if(!comparableCardioSettings(last))return {...unknown,days,note:"Record resistance or incline for reliable machine comparisons."};
 const speed=h=>num(h,"distance")>0?num(h,"distance")*60/Number(h.minutes):num(h,"speed")>0?num(h,"speed"):null;
 const a=comparable.slice(0,2),b=comparable.slice(-2);
 const mean=(arr,fn)=>arr.every(h=>fn(h)!==null)?arr.reduce((n,h)=>n+fn(h),0)/arr.length:null;
 const s1=mean(a,speed),s2=mean(b,speed),hr1=mean(a,h=>num(h,"hr")>0?num(h,"hr"):null),hr2=mean(b,h=>num(h,"hr")>0?num(h,"hr"):null);
 const pace=s1>0&&s2>0?(s2/s1-1)*100:null,hr=hr1!==null&&hr2!==null?hr2-hr1:null;
 const improving=pace!==null&&(pace>=3&&(hr===null||hr<=5)||Math.abs(pace)<=3&&hr!==null&&hr<=-5);
 const harder=b.some(h=>h.reviewCapacity==="less");
 return {status:harder?"caution":improving?"improving":pace===null?"learning":"stable",days,pace,hr,note:harder?"Recent cardio felt too demanding. Keep an easy pace.":improving?"Comparable sessions suggest aerobic improvement. Keep the usual duration; progress pace or resistance gradually only if comfortable.":pace===null?"Record speed or distance for matched performance comparisons.":"No clear improvement signal yet. Keep the usual duration and collect comparable sessions."};
}


/* Trends are observations, never estimates of body fat or muscle mass. */
function bodyComposition(p,weights=[],measurements=[],history=[],checks=[],date,gym="main"){
 const end=weekStart(date),middle=shiftDate(end,-14),start=shiftDate(end,-28);
 const value=(v,min,max)=>v!==""&&v!=null&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
 const daily=(records,fn,lo,hi)=>[...new Map(records.filter(r=>r.date>=lo&&r.date<hi&&fn(r)!==null).map(r=>[r.date,fn(r)])).values()];
 const compare=(records,fn,min)=>{const a=daily(records,fn,start,middle),b=daily(records,fn,middle,end),mean=v=>v.reduce((n,x)=>n+x,0)/v.length;if(a.length<min||b.length<min)return {known:false,counts:[a.length,b.length]};const before=mean(a),after=mean(b);return {known:true,before,after,change:after-before,pct:(after-before)/before*100,counts:[a.length,b.length]}};
 const weight=compare(weights,r=>value(r.kg,30,350),3),waist=compare(measurements,r=>value(r.values?.Waist,10,300),2);
 const strength=longTermProfile(history.filter(r=>r.date>=start&&r.date<end),[],[],[],shiftDate(end,-1),gym);
 const established=Object.values(strength.groups).filter(g=>g.comparisons>=3),up=established.reduce((n,g)=>n+g.up,0),down=established.reduce((n,g)=>n+g.down,0),pairs=established.reduce((n,g)=>n+g.comparisons,0);
 const performance=pairs<4?"unknown":down>=2&&down>up?"declining":up>=2&&up>down?"improving":down===0?"maintained":"mixed";
 const poor=new Set(checks.filter(c=>c.date>=middle&&c.date<end&&["reduced","rest"].includes(c.level)).map(c=>c.date)).size,weekly=weightReview(weights,date);
 let status="learning",note="More consistently recorded weights and waist measurements are needed. Do not react to daily changes.";
 if(poor>=3||performance==="declining"||weekly?.status==="trend"&&weekly.pct< -1){status="caution";note="Recovery, comparable strength or recent weight change suggests caution. Do not increase cardio or restriction to force weight loss; review recovery and adequate food."}
 else if(weight.known&&waist.known){
 if(waist.change<=-1&&Math.abs(weight.pct)<=2&&["maintained","improving"].includes(performance)){status="encouraging";note="Waist is trending down while comparable strength is maintained or improving. This is consistent with favourable change, but does not prove fat loss or muscle gain."}
 else if(Math.abs(weight.pct)<.5&&Math.abs(waist.change)<1){status="stable";note="Weight and waist are broadly stable in these samples. Continue monitoring rather than forcing changes."}
 else {status="mixed";note="Weight and waist have changed. Interpret alongside recovery and performance; these measures cannot identify fat or muscle mass."}
 }else if(weight.known){status="weight-only";note="Weight trend available; add consistent waist measurements if useful. Weight alone cannot distinguish fat, water or muscle."}
 return {status,note,weight,waist,performance,pairs,poor,from:start,to:shiftDate(end,-1)};
}
function muscleDevelopment(p,history=[],date,gym="main",mode="coach",checks=[]){
 const end=weekStart(date),middle=shiftDate(end,-7),start=shiftDate(end,-14);
 const a=history.filter(h=>h.date>=start&&h.date<middle),b=history.filter(h=>h.date>=middle&&h.date<end),prior=muscleLoad(a),recent=muscleLoad(b),coverage=mode==="own"?null:programmeCoverage(p);
 const days=h=>new Set(h.filter(r=>workSets(r).length).map(r=>r.date)).size,observed=days(a)>=2&&days(b)>=2,profiles=longTermProfile(history,[],checks,[],date,gym);
 return Object.fromEntries(muscles.map(m=>{
 const insight=muscleInsight(p,history,date,gym,m),g=profiles.groups[m],target=coverage?.[m]?.sets??null;
 const actualDays=rows=>new Set(rows.filter(h=>workSets(h).length&&library.find(x=>x.id===h.id)?.muscle===m).map(h=>h.date)).size;
 let status="learning",note="Collect comparable performance and completed-week workload.";
 if(p.muscles[m]==="exclude"){status="excluded";note="Direct training excluded by your settings; indirect involvement may still occur."}
 else if(g.caution||insight.status==="declining"){status="caution";note="Repeated difficulty or declining performance: review recovery and rest before adding workload."}
 else if(observed&&target>0&&prior[m].direct===0&&recent[m].direct===0){status="coverage";note="No direct sets logged in either completed week despite planned coverage. Review attendance or exercise selection; do not cram missed sets."}
 else if(insight.status==="progressing"||g.confidence==="established"&&g.up>=2&&g.up>g.down){status="progressing";note="Comparable performance is improving. Keep the current approach while it works."}
 else if(insight.status==="stable"){status="stable";note="Comparable performance is stable. Review effort and rest before changing volume."}
 else if(observed&&target===0){status="coverage";note="No direct sets in the current programme. Review priorities, equipment and session time if direct work is desired."}
 return [m,{status,note,prior:prior[m],recent:recent[m],priorDays:actualDays(a),recentDays:actualDays(b),plannedSets:target,comparisons:g.comparisons,up:g.up,down:g.down}];
 }));
}
const promptAnswers=["yes","no","skip"];
function coachPrompt(ctx,responses=[]){
 const {p,history=[],sessions=[],checks=[],cardio=[],date,gym="main",check={}}=ctx;
 if(responses.some(r=>r.date===date)||check.ill)return null;
 const recent=(r,n)=>r.date<date&&r.date>=shiftDate(date,-n);
 const available=id=>!responses.some(r=>r.id===id&&r.date>=shiftDate(date,-7)&&r.date<=date);
 const make=(id,question,reason)=>available(id)?{id,question,reason}:null;
 const hard=new Set(sessions.filter(s=>recent(s,7)&&s.sets>0&&(s.review?.effort==="hard"||s.review?.feeling==="exhausted")).map(s=>s.date)).size;
 if(hard>=2&&check.level!=="reduced"&&!check.manualPoor){const q=make("fatigue","Are you still feeling unusually tired from recent workouts?","Two recent workouts were reported as demanding.");if(q)return q;}
 const profile=longTermProfile(history,sessions,checks,cardio,date,gym);
 for(const m of muscles){if(p.muscles[m]==="exclude"||!profile.groups[m].caution||(check.soreMuscles||[]).includes(m))continue;const q=make("muscle:"+m,"Are your "+m.toLowerCase()+" still sore or poorly recovered today?","Repeated difficult exercise feedback for this muscle.");if(q)return q;}
 const tough=new Set(cardio.filter(c=>recent(c,7)&&(c.effort==="hard"||c.reviewCapacity==="less")).map(c=>c.date)).size;
 if(tough>=2){const q=make("cardio","Would an easier cardio session suit you today?","Two recent cardio sessions were reported as demanding.");if(q)return q;}
 return null;
}
function promptCheck(check={},responses=[],date){
 const yes=responses.filter(r=>r.date===date&&r.answer==="yes");
 return {...check,manualPoor:!!check.manualPoor||yes.some(r=>r.id==="fatigue"),soreMuscles:[...new Set([...(check.soreMuscles||[]),...yes.filter(r=>r.id.startsWith("muscle:")).map(r=>r.id.slice(7)).filter(m=>muscles.includes(m))])],coachCardioEasy:yes.some(r=>r.id==="cardio")};
}


/* FORGE internal knowledge base: evidence and app policy are deliberately separate.
   Numeric thresholds below are conservative software heuristics, not research-derived prescriptions. */
const knowledge=Object.freeze({
 effort:Object.freeze({sources:["https://rpstrength.com/blogs/articles/progressing-for-hypertrophy","https://pubmed.ncbi.nlm.nih.gov/33497853/","https://doi.org/10.1007/s40279-022-01667-2"],principle:"Failure is not required for adaptation. Estimated reserve is imperfect.",policy:"Leave reserve; do not increase load from unknown effort.",minReserve:2}),
 volume:Object.freeze({sources:["https://help.rpstrength.com/hc/en-us/articles/43864744488599-Hypertrophy-App-Progressions","https://help.rpstrength.com/hc/en-us/articles/43549477104151--Grow-Maintain-and-Emphasize-Progressions","https://pubmed.ncbi.nlm.nih.gov/41343037/","https://pubmed.ncbi.nlm.nih.gov/27433992/"],principle:"Training volume has a dose-response relationship with diminishing returns; individual response differs.",policy:"Use small evidence-gated additions; do not add work simply to meet a volume target.",maxAutoSets:4,maxExtraSets:1}),
 load:Object.freeze({sources:["https://pubmed.ncbi.nlm.nih.gov/33671664/"],principle:"Different load ranges can support adaptation; heavier loads favour maximal strength.",policy:"Use the smallest known increment, after repeated comparable success.",maxIncrease:.10,minimumDays:2}),
 recovery:Object.freeze({sources:[],principle:"Symptoms and repeated difficulty take priority over performance targets.",policy:"Pain or illness overrides progression; fatigue and return weeks block increases.",lightReserve:4}),
 cardio:Object.freeze({sources:[],principle:"Progression should be tolerable and specific to the activity.",policy:"User preference: normal duration 30 minutes; at least 14 days and six logged easy/moderate days before intervals. Shorten for safety or vigorous interval format.",baselineDays:14,baselineSessions:6,normalMinutes:30}),
 body:Object.freeze({sources:["https://pubmed.ncbi.nlm.nih.gov/21558571/","https://pubmed.ncbi.nlm.nih.gov/24864135/"],principle:"Weight trends and strength retention provide context, not direct composition measurement.",policy:"Do not prescribe restriction or extra cardio from weight change alone."})
});
function decisionGuard(x,ctx={}){
 const {history=[],sessions=[],checks=[],date,gym="main",check={},recent=[]}=ctx;
 const base={allowIncrease:false,confidence:"limited",reason:"More comparable performance is needed.",rule:"load"};
 if(!x||x.pain)return {...base,reason:"Pain or unavailable exercise: do not progress.",rule:"recovery"};
 if(!check.forecast&&exerciseSoreness(x,check)>=4)return {...base,reason:"Soreness in a primary or secondary working muscle: keep the exercise lighter; do not increase load.",rule:"recovery"};
 if(x.support||x.adapted||x.rir>=4||readiness(check,recent).level!=="normal"||ctx.recovery==="poor")return {...base,reason:"Recovery or lighter-session guidance takes priority.",rule:"recovery"};
 if(!validDate(date))return base;
 const block=ctx.policy||trainingBlock(history,checks,date,sessions,ctx.p||null,gym);

 if(x.volumeTrial||x.frequencyTrial)return {...base,reason:"Trial volume increase: hold load steady this week.",rule:"volume"};
 if(["recovery","reentry"].includes(block.phase))return {...base,reason:block.note,rule:"recovery"};
 const recurring=sorenessTrends(checks,date).groups.filter(g=>g.recurring).map(g=>g.muscle);
 if([x.muscle,...secondary(x)].some(m=>recurring.includes(m)))return {...base,reason:"Repeated soreness in a working muscle: hold progression and review recovery.",rule:"recovery"};
 const profile=longTermProfile(history,sessions,checks,[],date,gym);
 if(profile.recovery.caution||profile.groups[x.muscle]?.caution)return {...base,reason:"Repeated workload or recovery concerns: hold progression.",rule:"recovery"};
 const plateau=plateauEvidence(x,history,date,gym,checks);
 if(plateau.status==="pain"||plateau.status==="declining"||plateau.status==="plateau"&&["recovery","rest"].includes(plateau.reason))return {...base,reason:plateau.note,rule:"recovery"};
 const all=history.filter(h=>h.id===x.id&&validDate(h.date)&&h.date<=date).sort((a,b)=>a.date.localeCompare(b.date));
 const clear=all.filter(h=>h.cleared).at(-1)?.date;
 if(all.at(-1)?.pain)return {...base,reason:"Pain previously reported: do not progress.",rule:"recovery"};
 const valid=all.filter(h=>h.date<date&&h.date>=shiftDate(date,-28)&&(h.gymId||"main")===gym&&(!clear||h.date>clear)&&!h.pain&&!h.support&&!h.adapted&&workSets(h).length);
 const rows=[...new Map(valid.map(h=>[h.date,h])).values()].slice(-knowledge.load.minimumDays);
 const count=Math.max(1,Number(Array.isArray(x.sets)?x.sets.filter(s=>!s.warm).length:x.sets)||2);
 const last=rows.at(-1),weight=last?Number(workSets(last)[0].weight):null;
 const ready=rows.length>=knowledge.load.minimumDays&&weight>0&&rows.every(h=>{const sets=workSets(h);return h.complete!==false&&sets.length>=count&&sets.every(s=>s.weight!==""&&s.weight!=null&&Number(s.weight)===weight&&knownRir(s)&&Number(s.rir)>=Math.max(1,Number(x.rir)||knowledge.effort.minReserve)&&Number(s.rir)<=10&&Number.isInteger(Number(s.reps))&&Number(s.reps)<=100&&Number(s.reps)>=x.max&&Number.isFinite(Number(s.weight))&&Number(s.weight)<=1000)&&h.feedback!=="too-hard"});
 if(ready)return {allowIncrease:true,confidence:"corroborated",reason:"Two recent comparable sessions reached the rep target with reserve.",rule:"load"};
 if(block.phase!=="build"||block.learning||rows.length<2)return base;
 const reserve=Math.max(1,Number(x.rir)||knowledge.effort.minReserve);
 const comparable=rows.every(h=>h.complete!==false&&h.feedback!=="too-hard"&&workSets(h).length===count&&workSets(h).every(s=>
  s.weight!==""&&s.weight!=null&&Number(s.weight)===weight&&weight>=0&&weight<=1000
  &&knownRir(s)&&Number(s.rir)>=reserve&&Number(s.rir)<=10&&Number.isInteger(Number(s.reps))&&s.reps>=x.min&&s.reps<=x.max
 ));
 if(!comparable)return base;
 const [prior,current]=rows.map(workSets);
 if(current.some((s,i)=>Number(s.reps)<Number(prior[i].reps)||Math.abs(Number(s.rir)-Number(prior[i].rir))>1))return base;
 const next=current.findIndex(s=>Number(s.reps)<x.max&&Number(s.rir)>reserve);
 if(next<0)return base;
 const repTargets=current.map((s,i)=>Number(s.reps)+Number(i===next));
 return {...base,confidence:"corroborated",reason:"Two comparable sessions support one additional rep at the same load.",repTargets};
}
function phaseLoad(x,t,history,step,b){
 if(t.status==="pain"||t.weight===null||!b)return t;
 const rows=history.filter(h=>h.id===x.id&&!h.pain&&workSets(h).length).sort((a,b)=>a.date.localeCompare(b.date));
 if(b.phase==="recovery"){
  const first=rows.find(h=>h.date>=b.cycleStart&&!h.adapted),initial=first?Number(workSets(first)[0].weight):null,inc=Number(step),reduced=Number.isFinite(initial)&&initial<t.weight?initial:inc>0&&inc/t.weight<=.2?Math.round((t.weight-inc)*100)/100:null;
  return {...t,status:"recovery",suggested:null,nextReps:null,weight:reduced??t.weight,note:reduced!==null?"Lighter phase: use "+reduced+" kg as a conservative starting load and keep at least four good repetitions in reserve. Adjust to actual effort.":"Lighter phase: choose a manageable lighter load and keep at least four good repetitions in reserve; this equipment step is not known precisely."};
 }
 if(b.phase==="build"&&b.buildWeeks===0&&validDate(b.phaseStart)){const recent=rows.filter(h=>h.adapted&&h.date>=shiftDate(b.phaseStart,-14)&&workSets(h).every(s=>knownRir(s)&&Number(s.rir)>=3)).at(-1),weight=recent?Number(workSets(recent)[0].weight):null;if(weight!==null&&weight<t.weight)return {...t,status:"maintain",suggested:null,nextReps:null,weight,note:"Begin the new block from a recently tolerated lighter load, with three to four good repetitions in reserve."}}
 return t;
}
function guardedLoad(x,history,step,recovery,ctx={}){
 const weights=weightsFor(ctx.inventory,x);
 const t=guardedLoadResult(x,history,step,recovery,ctx,weights);
 if(weights&&t.weight!=null&&!weights.includes(t.weight)){
  const easier=loadMode(x)==="assistance"?weights.find(w=>w>=t.weight):weights.findLast(w=>w<=t.weight);
  return {...t,weight:easier??null,suggested:null,repTargets:undefined,nextReps:null,note:easier==null?"Choose an available setting that matches today's effort or skip.":"Available starting setting: "+easier+" kg. Check the prescribed effort before continuing."};
 }
 return t;
}
function guardedLoadResult(x,history,step,recovery,ctx,weights){
 const gym=ctx.gym||"main";
 const ledger=history.filter(h=>{
  if(h.id!==x.id)return false;
  const safetyEvent=h.pain||h.cleared;
  if((h.gymId||"main")!==gym&&!safetyEvent)return false;
  return !ctx.date||validDate(h.date)&&(h.date<ctx.date||h.date===ctx.date&&safetyEvent);
 }).sort((a,b)=>a.date.localeCompare(b.date));
 const lastClear=ledger.findLastIndex(h=>h.cleared);
 const local=ledger.slice(lastClear+1).map(h=>h.date===ctx.date||(h.gymId||"main")!==gym?{...h,sets:[]}:h);
 const block=ctx.policy||(ctx.date?trainingBlock(ctx.history||history,ctx.checks||[],ctx.date,ctx.sessions||[],ctx.p||null,ctx.gym||"main"):null),assisted=loadMode(x)==="assistance",base=loadRecommendation(x,local,step,recovery,weights),t=assisted?base:phaseLoad(x,base,local,step,block),g=decisionGuard(x,{...ctx,history:ctx.history||history,recovery,policy:block});
 const score=ctx.check?.forecast?0:exerciseSoreness(x,ctx.check);
 if(score>=7)return {...t,status:"stop",weight:null,suggested:null,nextReps:null,note:"Severe soreness in a working muscle: skip this movement today rather than substituting another exercise.",decision:g};
 if(t.status==="pain")return {...t,decision:g};
 if(assisted&&(score>=4||["recovery","reentry"].includes(block?.phase)||x.adapted||x.support||recovery==="poor")){
  const weight=nextSetting(t.weight,step,weights,1);
  return {...t,status:"recovery",weight,suggested:null,nextReps:null,note:weight===null?"Use more assistance for easier work, or skip if no suitable setting is available.":"Lighter work: try "+weight+" kg of assistance. More assistance makes the movement easier.",decision:g};
 }
 if(!assisted&&weights&&block?.phase==="recovery"&&score<4&&base.weight!=null){
  const weight=nextSetting(base.weight,step,weights,-1);
  return {...t,status:"recovery",weight,suggested:null,nextReps:null,note:weight==null?"Choose an easy variation if the lightest setting is too demanding.":"Lighter phase: start with the available "+weight+" kg setting and keep the prescribed reserve.",decision:g};
 }
 if(score>=4&&t.status!=="pain"){
  const inc=Number(step)>0&&Number(step)<=50?Number(step):.25;
  const weight=t.weight===null?null:Math.max(0,Math.round(Math.floor((Number(t.weight)*.6+1e-8)/inc)*inc*100)/100);
  return {...t,status:"recovery",weight:weight>0?weight:null,suggested:null,nextReps:null,note:weight>0?"Same exercise, lighter work: start around "+weight+" kg (about 60% of your recorded load), with fewer sets and at least five reps in reserve. Adjust down or skip if uncomfortable.":"Same exercise, lighter work: choose an easy resistance with at least five reps in reserve. No suitable lighter load is known; reduce resistance safely or skip.",decision:g};
 }
 if(g.repTargets&&["maintain","plateau"].includes(t.status)&&t.weight!==null){
  const reserve=Math.max(1,Number(x.rir)||knowledge.effort.minReserve);
  return {...t,repTargets:g.repTargets,note:"Same load, rep goal by set: "+g.repTargets.join(" / ")+". Leave "+reserve+" good "+(reserve===1?"rep":"reps")+" in reserve.",decision:g};
 }
 const positive=t.status==="progress";
 return positive&&!g.allowIncrease?{...t,status:"maintain",suggested:null,nextReps:null,note:g.reason,decision:g}:{...t,decision:g};
}
function guardedLive(x,step,ctx={}){
 const last=workSets(x).at(-1),mode=loadMode(x),weights=weightsFor(ctx.inventory,x);
 const difficult=last&&knownRir(last)&&Number(last.rir)<Math.max(1,x.rir||2);
 const direction=(difficult?-1:1)*(mode==="assistance"?-1:1);
 const next=last?nextSetting(last.weight,step,weights,direction):null;
 const inc=weights?(next==null?null:Math.abs(next-Number(last.weight))):step;
 let t=liveSetAdvice(x,inc);
 if(mode==="assistance"){
  const canEase=t.status==="hard"&&next!=null&&!x.pain&&x.sets.some(s=>!s.done&&!s.warm);
  t={...t,suggested:canEase||t.suggested!=null?next:null,note:t.status==="hard"?"Rest longer and use more assistance, or stop.":t.status==="easy"?"Less assistance makes a set harder. Keep the prescribed reserve.":t.note};
 }
 if(mode==="bodyweight")t={...t,suggested:null};
 const g=decisionGuard(x,ctx);
 const score=ctx.check?.forecast?0:exerciseSoreness(x,ctx.check);
 if(score>=7)return {...t,status:"stop",suggested:null,note:"Severe soreness: skip this movement today. Do not substitute extra work for it.",decision:g};
 if(score>=4&&!x.pain)return {...t,status:t.status==="hard"?"hard":"light",suggested:null,note:t.status==="hard"?"Too close to failure for sore muscles. Lower resistance further or stop this movement.":"Keep the same exercise easy, with fewer sets and at least five reps in reserve. Lower resistance further or skip if uncomfortable.",decision:g};
 if((t.status==="easy"||t.suggested!==null&&last&&loadDelta(x,t.suggested,last.weight)>0)&&!g.allowIncrease)return {...t,suggested:null,note:g.reason,decision:g};
 return {...t,decision:g};
}

function firstStrengthDate(history,date){
 const known=new Set(library.map(x=>x.id));let first=null;for(const h of history)if(h&&known.has(h.id)&&validDate(h.date)&&h.date<=date&&!h.pain&&!h.adapted&&!h.support&&h.complete!==false&&Array.isArray(h.sets)&&h.sets.some(s=>s&&s.done&&!s.warm&&s.weight!==""&&s.weight!=null&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&s.reps!==""&&s.reps!=null&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0&&Number(s.reps)<=200&&Number(s.weight)<=1000))if(!first||h.date<first)first=h.date;
 return first;
}
function stableWorkSets(rows,strict){
 const sets=rows.map(workSets),reference=sets[0];
 return sets.every(day=>day.length===reference.length&&day.every((s,i)=>{
  const a=reference[i],weight=Number(s.weight),reps=Number(s.reps),rir=Number(s.rir);
  return s.weight!==""&&s.weight!=null&&Number.isFinite(weight)&&weight>=0&&weight<=1000&&weight===Number(a.weight)
   &&Number.isInteger(reps)&&reps>=1&&reps<=200&&reps===Number(a.reps)
   &&knownRir(s)&&(strict?(rir===2||rir===3)&&rir===Number(a.rir):rir>=2&&rir<=10&&Math.abs(rir-Number(a.rir))<=1);
 }));
}
function improvedWorkSets(earlier,later,exercise){
 const previous=workSets(earlier),current=workSets(later);
 if(previous.length!==current.length)return false;
 return current.some((s,i)=>{
  const a=previous[i],weight=Number(s.weight),before=Number(a.weight),reps=Number(s.reps),priorReps=Number(a.reps);
  return a.weight!==""&&a.weight!=null&&s.weight!==""&&s.weight!=null&&Number.isFinite(weight)&&Number.isFinite(before)
   &&priorReps>0&&reps>0&&knownRir(a)&&knownRir(s)&&Math.abs(Number(s.rir)-Number(a.rir))<=1
   &&loadDelta(exercise,weight,before)>=0&&reps>=priorReps&&(loadDelta(exercise,weight,before)>0||reps>priorReps);
 });
}
function exerciseSensation(x,history=[],date,gym="main",first=undefined,introduction=null,{checks=[],cycleStart,phase}={}){
 const intro=introduction||familiarisation(history,date);if(first===undefined)first=intro.first;
 const elapsed=first?Math.floor((Date.parse(date)-Date.parse(first))/86400000):0;
 const all=history.filter(h=>h&&h.id===x.id&&validDate(h.date)&&h.date<date).sort((a,b)=>a.date.localeCompare(b.date)),clear=all.filter(h=>h.cleared).at(-1)?.date;
 const completed=all.filter(h=>(h.gymId||"main")===gym&&h.date>=shiftDate(date,-56)&&h.complete!==false&&(!clear||h.date>clear)&&!h.pain&&!h.adapted&&!h.support&&Array.isArray(h.sets)&&workSets(h).length);
 const eligible=completed.filter(h=>sensationOptions.includes(h.pump)&&sensationOptions.includes(h.burn));
 const rated=[...new Map(eligible.map(h=>[h.date,h])).values()].slice(-6),n=rated.length,tail=rated.slice(-3),value=v=>sensationOptions.indexOf(v),avg=(a,k)=>a.length?a.reduce((s,h)=>s+value(h[k]),0)/a.length:null;
 const result={days:n,elapsed,pumpAverage:avg(rated,"pump"),burnAverage:avg(rated,"burn"),score:0,status:"learning",note:"Collect pump and burn feedback; it does not prove muscle growth."};
 if(intro.learning||n<3)return {...result,note:intro.learning?"Introduction: one calendar week is required; pump and burn are observation only.":"At least three rated exercise days are needed before considering this feedback."};
 const perf=plateauEvidence(x,all,date,gym,checks),low=tail.every(h=>h.pump==="none"&&h.burn!=="strong"),falling=n>=6&&avg(rated.slice(0,3),"pump")-avg(tail,"pump")>=1&&avg(rated.slice(0,3),"burn")-avg(tail,"burn")>=1;
 const progressing=perf.status==="progressing"||rated.slice(1).some((h,i)=>improvedWorkSets(rated[i],h,x));
 if(perf.status==="declining"||tail.some(h=>h.feedback==="too-hard"))return {...result,status:"review",score:0,note:"Performance or workload concerns take priority over sensation. Review recovery, rest and technique before progressing."};
 if(progressing)return {...result,status:"retain",score:tail.every(h=>h.pump==="strong"&&h.burn!=="none"&&h.feedback==="right"&&h.restFeedback==="right"&&workSets(h).every(s=>knownRir(s)&&Number(s.rir)>=2))?1:0,note:"Comparable progress supports keeping this exercise, regardless of pump or burn."};
 const main=isMainLift(x);
 if((main||isolation(x))&&perf.status==="plateau"&&perf.reason==="unclear"&&!["recovery","reentry"].includes(phase)){
  const from=main?intro.end:[cycleStart,intro.end].filter(validDate).sort().at(-1);
  const count=main?6:4,days=[...new Map(completed.filter(h=>!from||h.date>=from).map(h=>[h.date,h])).values()].slice(-count);
  const signal=days.length===count&&["pump","burn"].find(key=>days.every(h=>h[key]==="none"));
  if(signal&&days[0].date<=shiftDate(days.at(-1).date,main?-21:-14)&&stableWorkSets(days,main)
     &&days.every(h=>h.feedback==="right"&&(main?h.restFeedback==="right"&&[h.pump,h.burn].every(v=>v==="none"||v==="mild"):h.restFeedback!=="short"))
     &&(!main||(!validDate(cycleStart)||days.filter(h=>h.date>=cycleStart).length>=2)
       &&(!x.max||workSets(days.at(-1)).some(s=>Number(s.reps)<x.max))
       &&!checks.some(c=>days.some(h=>h.date===c.date)&&(["reduced","rest"].includes(c.level)||exerciseSoreness(x,c)>=4)))){
   return {...result,status:"consider-alternative",note:"No "+signal+" across "+(main?"six":"four")+" comparable sessions, with flat performance. "+(main?"Consider another lift with the same movement pattern.":"Consider another isolation exercise for the same muscle.")};
  }
 }
 if(low||falling)return {...result,status:"review",note:"Repeated low or falling sensation: review setup, range and technique; keep collecting performance evidence."};
 return {...result,status:"retain",note:"No sensation-based reason to change this exercise. Continue tracking measurable progress."};
}
function exerciseEvidence(x,history=[],date,gym="main",first=undefined,introduction=null,sensationContext){
 const all=history.filter(h=>h.id===x.id&&h.date<=date);let clear=-1;all.forEach((h,i)=>{if(h.cleared)clear=i});
 const recent=all.slice(clear+1).filter(h=>(h.gymId||"main")===gym&&h.date>=shiftDate(date,-56)&&workSets(h).length&&!h.pain&&!h.adapted&&!h.support);
 const byDay=new Map();for(const h of recent)byDay.set(h.date,h);
 const a=[...byDay.values()].slice(-4),last=a.at(-1),prev=a.at(-2);
 let score=0,change=null,rest=x.rest||90;
 if(last&&prev){
  const trend=compareWorkSets(x,prev,last);
  if(trend&&trend!=="mixed"){
   const before=workSets(prev),after=workSets(last);
   if(after.every((s,i)=>Number(s.weight)===Number(before[i].weight)))change=after.reduce((n,s,i)=>n+Number(s.reps)-Number(before[i].reps),0);
   if(trend==="up")score+=3;if(trend==="down")score-=2;
  }
  if(a.slice(-2).every(h=>h.feedback==="right"))score+=2;
  if(a.slice(-2).every(h=>h.feedback==="too-hard"))score-=5;
 }
 if(a.length>=2&&a.slice(-2).every(h=>h.restFeedback==="short"))rest=Math.min(300,rest+30);
 const sensation=exerciseSensation(x,history,date,gym,first,introduction,sensationContext);return {days:a.length,score:score+sensation.score,change,rest,sensation,reason:score>0?"Comparable performance or consistent positive workload feedback":score<0?"Recent difficulty; review before changing movements":"More comparable training needed"};
}
function learnedPreferences(p,history,date,gym,sessions=[]){
 const scores={};if(!date)return scores;
 const intro=familiarisation(history,date,sessions),first=intro.first;if(intro.learning)return scores;const byId=new Map();for(const h of history){if(!byId.has(h.id))byId.set(h.id,[]);byId.get(h.id).push(h)}
 const byExercise=new Map(library.map(x=>[x.id,x]));
 for(const [id,rows] of byId){const x=byExercise.get(id);if(x&&eligible(p,x)){let ev=exerciseEvidence(x,rows,date,gym||"main",first,intro);if(ev.days>=2)scores[id]=ev.score}}
 return scores;
}
function restRecommendation(x,history,date,gym){return exerciseEvidence(x,history,date,gym).rest}
function applyWeightsFeedback(items,sessions,p,date,gym,day,routineId,allowMore){
 if(!sessions?.length||!validDate(date)||!items.some(Boolean))return items;
 const ids=new Set(items.filter(Boolean).map(x=>day===null?x.id:x.baseId||x.weeklyTemplateId||x.id));
 const previous=sessions.filter(s=>{
  if(!s||!s.sets||s.date>=date||s.date<shiftDate(date,-28)||(s.gymId||"main")!==gym||s.timeLimitMinutes||s.weightsBudgetMinutes!=null&&s.weightsBudgetMinutes!==Number(p.minutes))return false;
  if(day===null){
   if(s.kind!=="custom"||s.partnerSession)return false;
   if(routineId&&s.routineId&&routineId!==s.routineId)return false;
  }else if(s.kind!=="planned"||s.day!==day)return false;
  if(!Array.isArray(s.exerciseIds))return false;
  const logged=new Set(s.exerciseIds);
  const common=[...logged].filter(id=>ids.has(id)).length;
  return common>0&&common>=Math.ceil(Math.max(ids.size,logged.size)/2);
 }).sort((a,b)=>b.date.localeCompare(a.date))[0];
 if(!previous)return items;
 const feedback=previous.review?.timeFit,actual=previous.actualWeightsMinutes;
 const comparable=previous.weightsTimeReview===true||!previous.cardioMinutes;
 const fit=comparable?feedback:null;
 const prior=Math.max(-3,Math.min(1,Number(previous.timeSetOffset)||0));
 let target=prior;
 if(fit==="long"||!fit&&actual>p.minutes+5)target=Math.max(-3,prior-1);
 if(fit==="short"&&(!actual||actual<=p.minutes)&&previous.complete!==false)target=Math.min(1,prior+1);
 const extraUsed=sessions.some(s=>s.date>=weekStart(date)&&s.date<date&&(s.gymId||"main")===gym&&s.timeSetOffset>0);
 if(!target||target>0&&(!allowMore||extraUsed||items.some(x=>x&&(x.adapted||x.pain||x.support||x.volumeTrial))))return items;
 const more=target>0,adjusted=items.slice(),count=x=>Array.isArray(x.sets)?x.sets.length:x.sets;
 for(let step=0;step<Math.abs(target);step++){
  const options=adjusted.map((x,i)=>({x,i})).filter(({x})=>x&&!x.adapted&&!x.pain&&!x.support&&!x.volumeTrial&&!x.routineSetChange&&
   (more?!x.carryFrom&&!isMainLift(x)&&["develop","priority"].includes(p.muscles[x.muscle])&&count(x)<knowledge.volume.maxAutoSets:count(x)>(isMainLift(x)?2:1)));
  options.sort((a,b)=>Number(isMainLift(a.x))-Number(isMainLift(b.x))||count(b.x)-count(a.x)||b.i-a.i);
  let changed=false;
  for(const {x,i} of options){
   const delta=more?1:-1,sets=Array.isArray(x.sets)?(more?[...x.sets,{...x.sets.at(-1)}]:x.sets.slice(0,-1)):x.sets+delta;
   const total=(x.timeSetChange||0)+delta;
   const reason="Coach "+(more?"added ":"trimmed ")+Math.abs(total)+(Math.abs(total)===1?" set":" sets")+" on "+x.name+" based on your previous weights time.";
   const candidate={...x,sets,timeSetChange:total,timeSetReason:reason};
   if(more&&sessionDuration(adjusted.map((v,j)=>j===i?candidate:v)).strength>p.minutes)continue;
   adjusted[i]=candidate;changed=true;break;
  }
  if(!changed)break;
 }
 return adjusted;
}
function recentSessionFeedback(sessions,day,date){
 if(!date)return {reduce:false,note:""};
 const latest=sessions.filter(s=>s.day===day&&s.sets>0&&s.date<date&&s.date>=shiftDate(date,-14)&&s.kind!=="quick"&&s.review).sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
 return sessionReviewSignal(latest?.review);
}
function sessionReviewSignal(review){
 if(review?.effort==="hard")return {reduce:true,note:"Your last comparable weights session felt too demanding. Reduce working sets and keep 3–4 reps in reserve."};
 if(review?.feeling==="exhausted")return {reduce:true,note:"You reported feeling exhausted after the last comparable workout. Begin conservatively and check recovery."};
 return {reduce:false,note:""};
}
function customReviewSignal(sessions,ids,date,gym){
 const key=[...new Set(ids)].sort().join("|");
 if(!key||!date)return {reduce:false,note:""};
 const latest=sessions.filter(s=>s.kind==="custom"&&s.sets>0&&s.date<date&&s.date>=shiftDate(date,-14)&&(s.gymId||"main")===gym&&Array.isArray(s.exerciseIds)&&[...new Set(s.exerciseIds)].sort().join("|")===key&&s.review).sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
 return sessionReviewSignal(latest?.review);
}
function sessionReviewAdvice(review={}){
 const notes=[];
 const strength=sessionReviewSignal(review);
 if(strength.reduce)notes.push("Start your next comparable weights session conservatively; check recovery before increasing workload.");
 else if(review.effort==="easy")notes.push("There may be room to progress. Logged repetitions, technique and reps in reserve must support any increase.");
 if(review.feeling==="tired"||review.feeling==="exhausted")notes.push("Prioritise recovery and reassess how you feel before your next session.");
 if(review.cardioCapacity==="less")notes.push("Next comparable cardio session: reduce duration or effort.");
 else if(review.cardioCapacity==="more")notes.push("Keep cardio progression gradual; feeling able to do more is not a reason to sprint or train to exhaustion.");
 if(review.timeFit==="long")notes.push("Coach can trim working sets next time you do a comparable weights session.");
 if(review.timeFit==="short")notes.push("Coach can restore or add a working set when time, recovery and your programme allow.");
 return notes.length?notes.join(" "):"Keep building on this baseline. Your logged sets and recovery guide progression.";
}

// Rest is counted across calendar boundaries and across gyms, by strength days.
function strengthDates(sessions=[],history=[]){return [...new Set([...sessions.filter(s=>s&&validDate(s.date)&&s.sets>0).map(s=>s.date),...history.filter(h=>h&&validDate(h.date)&&workSets(h).length).map(h=>h.date)])]}
function strengthWindowCounts(dates,firstStart,lastStart){
 const counts=[];
 let count=0;
 for(let i=0;i<7;i++)if(dates.has(shiftDate(firstStart,i)))count++;
 for(let start=firstStart;start<=lastStart;start=shiftDate(start,1)){
  counts.push(count);
  if(dates.has(start))count--;
  if(dates.has(shiftDate(start,7)))count++;
 }
 return counts;
}
function minimumRestDays(dates,date){
 if(!validDate(date))return 0;
 const set=new Set(dates);set.add(date);
 return 7-Math.max(...strengthWindowCounts(set,shiftDate(date,-6),date));
}
function restWindowAllowed(dates,date){return minimumRestDays(dates,date)>=1}
function moveCoachWorkout(p,date,from,to,record,sessions=[],history=[],neighbourDates=[]){
 if(!validDate(date)||!validDate(from)||!validDate(to)||to<date||from===to)return null;
 const old=effectiveWeek(p,record&&validWeekSchedule(record)?record.week:date,record),done=completedTemplateDays(old,sessions,history,date),source=old.entries.find(e=>e.date===from),other=old.entries.find(e=>e.date===to);
 if(!source||strengthDates(sessions,history).includes(to)||done.has(source.day)||other&&done.has(other.day)||to<old.week||to>shiftDate(old.week,6)||old.missed.some(m=>m.date===to)||other&&from<date)return null;
 const entries=old.entries.map(e=>e===source?{...e,date:to}:e===other?{...e,date:from}:e).sort((a,b)=>a.date.localeCompare(b.date));
 const dates=[...neighbourDates,...strengthDates(sessions,history),...entries.filter(e=>e.date>=date).map(e=>e.date)];
 if(!restWindowAllowed(dates,to)||other&&!restWindowAllowed(dates,from))return null;
 const next={...old,entries,note:"Workouts rearranged for this week. Coach aims for two days off weights in every seven and keeps at least one."};
 return validWeekSchedule(next)?next:null;
}
const missedReasons={time:"Not enough time",tired:"Too tired",sore:"Too sore",ill:"Ill / unwell",work:"Work or other commitments",other:"Other"};
const missedFlex={flexible:"Monday–Sunday available",weekdays:"Monday–Friday only",fixed:"Only my usual training days"};
const weekSignature=p=>[...new Set(p.days)].sort((a,b)=>a-b).join(",");
const scheduleDate=(week,day)=>shiftDate(week,(day+6)%7);
const validDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(Date.parse(d)).toISOString().slice(0,10)===d;
const scheduledDay=date=>new Date(date+"T12:00:00Z").getUTCDay();
function validWeekSchedule(s){
 if(!s||!validDate(s.week)||weekStart(s.week)!==s.week||typeof s.signature!=="string"||!/^([0-6](,[0-6]){0,5})?$/.test(s.signature)||!Array.isArray(s.entries)||s.entries.length>6||!Array.isArray(s.missed)||s.missed.length>7||!Array.isArray(s.dropped)||s.dropped.length>6||typeof s.note!=="string"||s.note.length>1000)return false;
 const allowed=s.signature?s.signature.split(",").map(Number):[],inWeek=d=>validDate(d)&&d>=s.week&&d<=shiftDate(s.week,6);
 return new Set(allowed).size===allowed.length&&s.entries.every(r=>r&&inWeek(r.date)&&allowed.includes(r.day)&&typeof r.light==="boolean")&&new Set(s.entries.map(r=>r.date)).size===s.entries.length&&new Set(s.entries.map(r=>r.day)).size===s.entries.length&&s.missed.every(r=>r&&inWeek(r.date)&&allowed.includes(r.day)&&Object.hasOwn(missedReasons,r.reason)&&Object.hasOwn(missedFlex,r.flex))&&new Set(s.missed.map(r=>r.date)).size===s.missed.length&&!s.entries.some(r=>s.missed.some(m=>m.date===r.date))&&s.dropped.every(d=>allowed.includes(d))&&new Set(s.dropped).size===s.dropped.length&&(s.omitted===undefined||Array.isArray(s.omitted)&&s.omitted.every(d=>s.dropped.includes(d)))&&!s.dropped.some(d=>s.entries.some(r=>r.day===d));
}
function validRollingStart(v){return v===undefined||!!v&&validDate(v.start)&&typeof v.signature==="string"&&Array.isArray(v.days)&&v.days.length>=1&&v.days.length<=6&&new Set(v.days).size===v.days.length&&v.days.every(d=>Number.isInteger(d)&&d>=0&&d<=6)&&v.signature===[...v.days].sort((a,b)=>a-b).join(",")&&Array.isArray(v.firstDays)&&v.firstDays.length>0&&new Set(v.firstDays).size===v.firstDays.length&&v.firstDays.every(d=>v.days.includes(d))&&Array.isArray(v.priorEntries)&&v.priorEntries.length<=6&&new Set(v.priorEntries.map(e=>e?.date)).size===v.priorEntries.length&&new Set(v.priorEntries.map(e=>e?.day)).size===v.priorEntries.length&&v.priorEntries.every(e=>e&&validDate(e.date)&&e.date<v.start&&weekStart(e.date)===weekStart(v.start)&&v.days.includes(e.day)&&typeof e.light==="boolean")}
function rollingCoachWeek(p,date,anchor){
 if(!anchor||!validRollingStart(anchor)||anchor.signature!==weekSignature(p)||weekStart(date)<weekStart(anchor.start))return null;
 const week=weekStart(date),entries=anchor.priorEntries.filter(e=>weekStart(e.date)===week).map(e=>({...e}));
 const first=Math.max(0,Math.floor((Date.parse(week)-Date.parse(anchor.start))/864e5/7));
 for(let cycle=first;cycle<=first+1;cycle++){
  const start=shiftDate(anchor.start,cycle*7),days=cycle===0?anchor.firstDays:anchor.days;
  days.forEach((day,i)=>{const d=shiftDate(start,i);if(weekStart(d)===week)entries.push({date:d,day,light:false})});
 }
 const result={week,signature:anchor.signature,entries:entries.sort((a,b)=>a.date.localeCompare(b.date)),missed:[],dropped:[],rolling:true,note:"Training weeks start on "+anchor.start+" and continue across calendar Mondays. Rest and recovery limits still apply."};
 return validWeekSchedule(result)?result:null;
}
function effectiveWeek(p,date,record){
 const week=weekStart(date),signature=weekSignature(p);
 if(record&&record.week===week&&record.signature===signature&&validWeekSchedule(record))return record;
 return {week,signature,entries:[...new Set(p.days)].sort((a,b)=>(a+6)%7-(b+6)%7).map(day=>({date:scheduleDate(week,day),day,light:false})),missed:[],dropped:[],note:""};
}
// Explicit source identity takes precedence over date inference. Custom and quick
// sessions occupy their actual date but never fulfil a coach template.
function templateCompletions(schedule,sessions=[],history=[],date=shiftDate(schedule.week,6)){
 const end=shiftDate(schedule.week,6),inside=d=>validDate(d)&&d>=schedule.week&&d<=end&&d<=date;
 const allowed=schedule.signature?schedule.signature.split(",").map(Number):[],done=sessions.filter(s=>s&&s.sets>0&&inside(s.date));
 const result=new Map();
 for(const s of done){
  const slot=s.scheduleDay??s.day;
  if((s.kind==="planned"||!s.kind)&&allowed.includes(slot)&&!result.has(slot))result.set(slot,s.date);
 }
 for(const x of schedule.entries){
  const rows=done.filter(s=>s.date===x.date);
  const legacy=rows.length>0&&rows.every(s=>!s.kind&&!Number.isInteger(s.day));
  const historyOnly=!rows.length&&history.some(h=>h&&inside(h.date)&&h.date===x.date&&workSets(h).length);
  if((legacy||historyOnly)&&!result.has(x.day))result.set(x.day,x.date);
 }
 return result;
}
function completedTemplateDays(schedule,sessions=[],history=[],date=shiftDate(schedule.week,6)){
 return new Set(templateCompletions(schedule,sessions,history,date).keys());
}
function missedWorkoutPlan(p,date,missDate,reason,flex,record,sessions=[],history=[],replan=false,calendar={}){
 if(!validDate(date)||!validDate(missDate)||!Array.isArray(p?.days))return null;
 const old=effectiveWeek(p,date,record),end=shiftDate(old.week,6),entry=old.entries.find(x=>x.date===missDate);
 const completed=new Set([...sessions.filter(s=>s.sets>0&&s.date<=date).map(s=>s.date),...history.filter(h=>h.date<=date&&workSets(h).length).map(h=>h.date)]),fulfilled=completedTemplateDays(old,sessions,history,date);
 if(!Object.hasOwn(missedReasons,reason)||!Object.hasOwn(missedFlex,flex)||(!replan&&(!entry||missDate>date||fulfilled.has(entry.day)||old.missed.some(x=>x.date===missDate)))||replan&&!old.missed.length)return null;
 const missed=(replan?old.missed.map((m,i)=>i===old.missed.length-1?{...m,flex}:m):[...old.missed,{date:missDate,day:entry.day,reason,flex}]).sort((a,b)=>a.date.localeCompare(b.date)),blocked=new Set(missed.map(x=>x.date));
 const completions=templateCompletions(old,sessions,history,date),locked=[];
 for(const [day,actual] of completions)if(!blocked.has(actual)&&!locked.some(x=>x.date===actual))locked.push({date:actual,day,light:old.entries.find(x=>x.day===day)?.light||false});
 // Include previously dropped templates when new availability makes room.
 const omitted=old.omitted||[];
 const pending=p.days.filter(day=>!omitted.includes(day)&&!fulfilled.has(day)&&(!old.rolling||old.entries.some(e=>e.day===day)||old.dropped.includes(day))).map(day=>old.entries.find(x=>x.day===day)||{date:scheduleDate(old.week,day),day,light:false}).sort((a,b)=>a.date.localeCompare(b.date));
 const available=[];
 for(let d=date;d<=end;d=shiftDate(d,1))if(!blocked.has(d)&&!completed.has(d)&&!calendar.unavailable?.includes(d)&&(flex==="flexible"||flex==="weekdays"&&![0,6].includes(scheduledDay(d))||flex==="fixed"&&p.days.includes(scheduledDay(d))))available.push(d);
 const week=weeklyPlan(p),byDay=new Map(week.map(row=>[row.day,row.items]));
 const templates=pending.map(x=>({...x,plan:byDay.get(x.day)||[]})).filter(x=>x.plan.length);
 const counts=rows=>{const out={};for(const x of rows)out[x.muscle]=(out[x.muscle]||0)+x.sets;return out};
 const logged=counts(history.filter(h=>h.date>=old.week&&h.date<=date).flatMap(h=>{const x=library.find(v=>v.id===h.id);return x?[{muscle:x.muscle,sets:workSets(h).length}]:[]}));
 const baseline=counts(week.flatMap(row=>row.items));
 const prior=shiftDate(old.week,-7),next=shiftDate(end,7);
 const original=new Set([-7,0,7].flatMap(offset=>p.days.map(d=>shiftDate(scheduleDate(old.week,d),offset))));
 const anchors=new Set([...completed].filter(d=>d>=prior&&d<=end));
 // The next week can have a different start day, moves or booked time away.
 const nextDates=calendar.nextDates??p.days.map(day=>shiftDate(scheduleDate(old.week,day),7));
 for(const d of nextDates)if(d>end&&d<=next)anchors.add(d);
 const firstWindow=shiftDate(old.week,-6),booked=strengthWindowCounts(anchors,firstWindow,end);
 const windowOffsets=new Map(available.map(d=>[d,(Date.parse(d)-Date.parse(old.week))/864e5]));
 const maxRun=set=>{let max=0,run=0;for(let d=prior;d<=next;d=shiftDate(d,1)){run=set.has(d)?run+1:0;max=Math.max(max,run)}return max};
 const runLimit=old.rolling?Math.max(2,p.days.length):Math.max(2,maxRun(original));
 const fitsRun=(set,date)=>{let run=1;for(let d=shiftDate(date,-1);set.has(d);d=shiftDate(d,-1))run++;for(let d=shiftDate(date,1);set.has(d);d=shiftDate(d,1))run++;return run<=runLimit};
 const recoveredThrough=[...completions.values()].sort().at(-1)||"";
 const heavy=missed.some(m=>["tired","sore","ill"].includes(m.reason)&&m.date>=recoveredThrough);
 let best={score:-Infinity,tightWindows:Infinity,entries:[]};
 function visit(t,s,chosen,windows){
  const set=new Set([...anchors,...chosen.map(x=>x.date)]);
  const tightWindows=windows.filter(count=>count===6).length;
  const extendedRuns=chosen.filter(x=>!fitsRun(set,x.date)).length;
  let consecutive=0;for(const d of chosen.map(x=>x.date))if(set.has(shiftDate(d,-1)))consecutive++;
  let overlap=0;for(let i=1;i<chosen.length;i++)if(chosen[i].date===shiftDate(chosen[i-1].date,1)){const a=counts(chosen[i-1].plan),b=counts(chosen[i].plan);for(const m of Object.keys(a))overlap+=Math.min(a[m],b[m]||0)}
  const totals=counts(chosen.flatMap(x=>x.plan)),coverage=Object.keys(baseline).reduce((n,m)=>n+Math.min(Math.max(0,baseline[m]-(logged[m]||0)),totals[m]||0)*(p.muscles[m]==="priority"?3:p.muscles[m]==="maintain"?.5:1),0);
  const movement=chosen.reduce((n,x)=>n+Math.abs((Date.parse(x.date)-Date.parse(x.original))/86400000),0);
  const score=coverage*8-consecutive*8-overlap*4-movement-extendedRuns*100;
  if(chosen.length>best.entries.length||chosen.length===best.entries.length&&
     (tightWindows<best.tightWindows||tightWindows===best.tightWindows&&score>best.score)){
   best={score,tightWindows,entries:chosen.slice()};
  }
  for(let i=templates.length-1;i>=t;i--)for(let j=available.length-1;j>=s;j--){
   const x=templates[i];
   // Each date belongs to seven adjacent windows, starting six days before it.
   const date=available[j],offset=windowOffsets.get(date),updated=windows.slice();
   if(windows.slice(offset,offset+7).some(count=>count>=(calendar.twoRest?5:6)))continue;
   for(let k=offset;k<offset+7;k++)updated[k]++;
   visit(i+1,j+1,[...chosen,{day:x.day,date,original:x.date,light:x.light,plan:x.plan}],updated);
  }
 }
 visit(0,0,[],booked);
 const scheduled=best.entries.map((x,i)=>({date:x.date,day:x.day,light:!!x.light||(heavy&&i===0)})),entries=[...locked,...scheduled].sort((a,b)=>a.date.localeCompare(b.date));
 const dropped=[...new Set([...old.dropped,...pending.filter(x=>!entries.some(y=>y.day===x.day)).map(x=>x.day)])].filter(d=>!entries.some(x=>x.day===d));
 const restNote=best.tightWindows>booked.filter(count=>count===6).length?"At least one seven-day stretch has one day off weights so the remaining workouts can fit. ":"";
 const note=(flex==="fixed"?"Kept your usual training days. ":"Used available days for a temporary rearrangement. ")+(scheduled.length?scheduled.length+" remaining strength session"+(scheduled.length===1?"":"s")+". ":"No remaining strength session fits safely this week. ")+restNote+(heavy&&scheduled.length?"Next session is lighter; reassess recovery before training. ":"")+(dropped.length?dropped.length+" session"+(dropped.length===1?"":"s")+" left out rather than crammed in. ":"")+"Your normal schedule resumes next week.";
 return {week:old.week,signature:old.signature,entries,missed,dropped,note,...(old.omitted?{omitted:omitted.filter(d=>dropped.includes(d))}:{}),...(old.rolling?{rolling:true}:{})};
}
function replanMissedWeek(p,date,flex,record,sessions=[],history=[],calendar={}){
 if(!validDate(date))return null;
 const old=effectiveWeek(p,date,record),last=old.missed.at(-1);if(!last)return null;
 return missedWorkoutPlan(p,date,last.date,last.reason,flex,old,sessions,history,true,calendar);
}
// A reported missed workout cancels all automatic training for that calendar date.
function missedTrainingDay(record,date){
 return !!record?.missed?.some(m=>m.date===date);
}
function missedDayCardio(){
 return {type:null,minutes:0,effort:"easy",setting:"",note:"Workout missed. Full rest day: no weights or cardio scheduled.",missed:true};
}
function missedRecovery(check={},record,date){
 if(check.missedReviewed===true)return check;
 const reason=record?.missed?.find(x=>x.date===date)?.reason;
 if(reason==="ill")return {...check,ill:true};
 if(reason==="tired"||reason==="sore")return {...check,manualPoor:true};
 return check;
}

function catchUp(p,sessions,date,history=[]){
 const start=weekStart(date),day=new Date(date+"T12:00:00Z").getUTCDay(),idx=(day+6)%7;
 if(!start||p.days.includes(day)||idx===0)return null;
 const completed=new Set(sessions.filter(s=>s.sets>0&&s.kind!=="quick"&&s.date>=start&&s.date<=date).map(s=>s.day));
 const hasDate=d=>sessions.some(s=>s.date===d&&s.sets>0)||history.some(h=>h.date===d&&workSets(h).length);
 if(hasDate(date)||hasDate(shiftDate(date,-1)))return null;
 // No consecutive catch-up and regular strength day, and no stacking missed workouts.
 if(p.days.includes((day+1)%7))return null;
 const missed=p.days.filter(d=>(d+6)%7<idx&&!completed.has(d)&&!hasDate(shiftDate(start,(d+6)%7))).sort((a,b)=>(b+6)%7-(a+6)%7);
 return missed.length?{day:missed[0],note:"A missed strength session can fit today without adding a consecutive strength day. Do not double up."}:null;
}
function ratedCheckins(checks,from,to){const rows=new Map();for(const c of checks||[])if(c&&validDate(c.date)&&c.date>=from&&c.date<=to&&validSorenessRatings(c.muscleSoreness))rows.set(c.date,c);return [...rows.values()].sort((a,b)=>a.date.localeCompare(b.date))}
function sorenessTrends(checks,date){const from=shiftDate(date,-27),rows=ratedCheckins(checks,from,date),recent=rows.filter(c=>c.date>=shiftDate(date,-6)),prior=rows.filter(c=>c.date>=shiftDate(date,-13)&&c.date<shiftDate(date,-6));const mean=(r,m)=>r.length?r.reduce((n,c)=>n+c.muscleSoreness[m],0)/r.length:null;return {from,to:date,days:rows.length,recentDays:recent.length,priorDays:prior.length,groups:muscles.map(m=>{const points=rows.map(c=>({date:c.date,score:c.muscleSoreness[m]})),high=recent.filter(c=>c.muscleSoreness[m]>=4).length,severe=recent.filter(c=>c.muscleSoreness[m]>=7).length,a=mean(recent,m),b=mean(prior,m),today=points.find(c=>c.date===date)?.score??null,delta=recent.length>=3&&prior.length>=3?a-b:null;return {muscle:m,points,today,average:a,priorAverage:b,delta,high,severe,recurring:high>=3,status:recent.length<3?"learning":high>=3?"recurring":delta===null?"baseline":delta>=1?"rising":delta<=-1?"falling":"stable"}})}}
function coachingReport(p,history=[],sessions=[],checks=[],cardio=[],date,gym="main",policy=null){
 const start=weekStart(date),from=shiftDate(start,-7),to=shiftDate(start,-1),priorFrom=shiftDate(start,-14),priorTo=shiftDate(start,-8);
 // Public report inputs may contain incomplete imported records. Unknown data is never a zero baseline.
 history=(Array.isArray(history)?history:[]).filter(h=>h&&validDate(h.date)&&Array.isArray(h.sets)).map(h=>({...h,sets:h.sets.filter(s=>s&&typeof s==="object"&&s.reps!==""&&s.reps!=null&&Number.isInteger(Number(s.reps))&&Number(s.reps)>=1&&Number(s.reps)<=200&&s.weight!==""&&s.weight!=null&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number(s.weight)<=1000)}));
 sessions=(Array.isArray(sessions)?sessions:[]).filter(s=>s&&validDate(s.date));
 checks=(Array.isArray(checks)?checks:[]).filter(c=>c&&validDate(c.date));
 cardio=(Array.isArray(cardio)?cardio:[]).filter(c=>c&&validDate(c.date)&&c.minutes!==""&&Number.isFinite(Number(c.minutes))&&Number(c.minutes)>0&&Number(c.minutes)<=600);
 const week=(a,b)=>{const within=x=>x.date>=a&&x.date<=b,h=history.filter(within),c=cardio.filter(within),q=[...new Map(checks.filter(within).filter(x=>["normal","reduced","rest"].includes(x.level)).map(x=>[x.date,x])).values()],s=sessions.filter(within),t=recordTotals(h),rated=ratedCheckins(checks,a,b),strength=t.sets>0;return {from:a,to:b,days:new Set(h.filter(x=>workSets(x).length).map(x=>x.date)).size,sets:t.sets,reps:t.reps,volume:t.volume,cardioDays:new Set(c.map(x=>x.date)).size,cardioMinutes:c.reduce((n,x)=>n+Number(x.minutes),0),checkDays:q.length,ratedDays:rated.length,reducedDays:q.filter(x=>["reduced","rest"].includes(x.level)).length,reviewDays:new Set(s.filter(x=>x.review&&Object.keys(x.review).length).map(x=>x.date)).size,timeLimitedSessions:s.filter(x=>Number.isInteger(x.timeLimitMinutes)&&x.timeLimitMinutes>=1&&x.timeLimitMinutes<=240).length,hardReviews:s.filter(x=>x.review?.effort==="hard"||x.review?.feeling==="exhausted").length,evidence:{strength,cardio:c.length>0,recovery:q.length>0},hasData:!!(strength||c.length||q.length||s.length)}};
 const current=week(from,to),prior=week(priorFrom,priorTo),review=weeklyReview(p,history.slice().sort((a,b)=>a.date.localeCompare(b.date)),checks,date,sessions,gym,policy),trends=sorenessTrends(checks,to),recurring=trends.groups.filter(g=>g.recurring).map(g=>g.muscle),notes=[];
 const comparisons=Object.fromEntries(Object.entries({days:"strength",sets:"strength",reps:"strength",volume:"strength",cardioMinutes:"cardio",cardioDays:"cardio",checkDays:"recovery",reducedDays:"recovery"}).map(([key,domain])=>[key,current.evidence[domain]&&prior.evidence[domain]]));
 if(!current.hasData)notes.push("No records in the last completed week; no progress conclusion can be drawn.");
 else {if(!prior.hasData)notes.push("First recorded week available; establish a comparison before judging progress.");if(current.reducedDays>=3)notes.push("Repeated reduced or rest check-ins: prioritise recovery before increasing workload.");if(recurring.length)notes.push("Repeated moderate or higher soreness: "+recurring.join(", ")+". Review spacing and effort before progressing these muscles.");if(current.cardioMinutes>0)notes.push("Maintain your usual tolerable cardio duration; adjust effort first on ordinary fatigue days.");if(current.days>0&&current.reviewDays<current.days)notes.push("Complete exercise and session feedback to improve coaching confidence.");}
 if(current.timeLimitedSessions){
  const n=current.timeLimitedSessions;
  notes.push(n===1?"You shortened one workout for time this week.":"You shortened "+n+" workouts for time this week. If that keeps happening, review your usual session length in Programme setup.");
 }
 notes.push("Totals describe logged activity. Different exercises or gyms are not comparable strength measurements.");
 return {...current,prior,comparisons,comparisonAvailable:Object.values(comparisons).some(Boolean),review,recurring,notes};
}
function coachAnswer(topic,ctx){
 const {p,history,sessions,checks,cardio,date,gym,check}=ctx,profile=athleteProfile(history,sessions,checks,cardio,date,gym);
 if(topic==="reliability")return "FORGE uses comparable logged evidence. "+knowledge.effort.principle+" "+knowledge.load.policy+" "+knowledge.recovery.policy+" Numeric limits are conservative app rules, not clinical prescriptions.";
 if(topic==="body")return bodyComposition(p,ctx.weights||[],ctx.measurements||[],history,checks,date,gym).note;
 if(topic==="profile")return profileSummary(longTermProfile(history,sessions,checks,cardio,date,gym));
 if(topic==="recovery"){let r=readiness(check||{},checks.filter(x=>x.date<date).slice(-3));return r.note+" "+profile.poor+" reduced/rest check-ins recorded in the last seven days."}
 if(topic==="progress"){let report=coachingReport(p,history,sessions,checks,cardio,date,gym);return "Last completed week: "+report.days+" strength days, "+report.sets+" working sets and "+report.cardioMinutes+" cardio minutes. "+report.review.note}
 if(topic==="block"){const b=trainingBlock(history,checks,date,sessions,p,gym);return "Training block "+b.number+", week "+b.week+" ("+b.activeWeeks+" completed active weeks). "+b.note;}
 if(topic==="plateau"){const rows=library.filter(x=>eligible(p,x)).map(x=>({x,v:plateauEvidence(x,history,date,gym,checks)})).filter(r=>["plateau","declining"].includes(r.v.status)).slice(0,3);return rows.length?rows.map(r=>r.x.name+": "+r.v.note).join(" "):"No sustained comparable plateau identified. Keep logging actual effort and repetitions.";}
 if(topic==="cardio"){if(missedTrainingDay(ctx.weekSchedule,date))return missedDayCardio().note;const rows=[...new Set(cardio.filter(c=>(c.gymId||"main")===gym).map(c=>c.type))].map(t=>({t,v:cardioTrend(cardio,t,date,gym)})).sort((a,b)=>b.v.days-a.v.days).slice(0,3);return rows.length?rows.map(r=>r.t+": "+r.v.note).join(" "):"Keep your usual 30-minute cardio target at comfortable effort while establishing a baseline.";}
 if(topic==="schedule"){if(ctx.trainingMode!=="own"&&ctx.weekSchedule?.missed?.length)return ctx.weekSchedule.note;if(ctx.trainingMode==="own")return "You choose your workouts. Use your logged sessions and recovery to space demanding sessions; do not cram missed work. No automatic strength programme is active.";let c=catchUp(p,sessions,date,history);return c?c.note:"Keep the regular schedule. Do not cram missed training into consecutive days just to meet a target."}
 if(topic==="nutrition")return lifestyleReview(p,ctx.weights||[],ctx.habits||[],checks,date).actions.join(" ");
 return "FORGE uses your own recorded performance, effort, equipment and recovery. "+profile.days+" strength days and "+profile.workingSets+" working sets logged in the last six weeks. Choose a topic to review.";
}

/* Evidence-based, deterministic coaching. No external inference or claims of medical diagnosis. */
function muscleInsight(p,history,date,gym,muscle){
 const cutoff=shiftDate(date,-84),items=library.filter(x=>x.muscle===muscle),rows=[];
 for(const x of items){
  const all=history.filter(h=>h.id===x.id&&validDate(h.date)&&h.date<=date).sort((a,b)=>a.date.localeCompare(b.date));
  const clear=all.map(h=>!!h.cleared).lastIndexOf(true);
  const records=all.slice(clear+1).filter(h=>h.date>=cutoff&&(h.gymId||"main")===gym&&!h.pain&&!h.adapted&&!h.support&&workSets(h).length);
  const recent=[...new Map(records.sort((a,b)=>a.date.localeCompare(b.date)).map(h=>[h.date,h])).values()].slice(-6);
  if(!recent.length)continue;
  let pairs=0,up=0,down=0,flat=0;
  for(let i=1;i<recent.length;i++){
   const change=compareWorkSets(x,recent[i-1],recent[i]);if(!change||change==="mixed")continue;
   pairs++;if(change==="up")up++;else if(change==="down")down++;else flat++;
  }
  rows.push({id:x.id,name:x.name,days:recent.length,pairs,up,down,flat,hard:recent.filter(h=>h.feedback==="too-hard").length,short:recent.filter(h=>h.restFeedback==="short").length,last:recent.at(-1).date});
 }
 let pairs=rows.reduce((n,x)=>n+x.pairs,0),up=rows.reduce((n,x)=>n+x.up,0),down=rows.reduce((n,x)=>n+x.down,0),flat=rows.reduce((n,x)=>n+x.flat,0);
 const status=p.muscles[muscle]==="exclude"?"excluded":pairs<3?"baseline":down>=2&&down>up?"declining":up>=2&&up>down?"progressing":flat>=3&&up===0&&down===0?"stable":"mixed";
 let note={excluded:"Direct training is excluded by your settings.",baseline:"Not enough comparable sessions to judge progression. Record reps and reserve consistently.",declining:"Repeated decline at matched loads and effort. Review recovery and rest before increasing workload.",progressing:"Load or repetitions are improving at comparable effort. Maintain the current approach while progress continues.",stable:"Comparable repetitions have remained stable. Review rest, effort and technique before changing volume.",mixed:"Performance is mixed. Keep gathering comparable evidence rather than forcing changes."}[status];
 return {muscle,status,pairs,up,down,flat,rows,note};
}
function coachingQuestion(question,ctx){
 const q=String(question||"").toLowerCase().replace(/[^a-z0-9\s'-]/g," ").replace(/\s+/g," ").trim(),{p,history,date,gym}=ctx;
 const result=(topic,answer)=>({topic,answer});
 if(!q)return result("overview","Ask about your training, a particular exercise, muscle group, recovery, cardio or schedule.");
 if(/\b(chest pain|faint|fainting|severe pain|shortness of breath|dizzy|dizziness)\b/.test(q))return result("recovery","Stop exercising if you have these symptoms. Severe or sudden symptoms need urgent medical assessment; do not rely on FORGE to diagnose them.");
 if(/\b(pain|injury|injured|hurt|hurts|swelling|sharp ache)\b/.test(q))return result("recovery","Stop the painful movement and use the pain flag in your workout. FORGE cannot diagnose the cause. Seek professional assessment for persistent, severe or worsening symptoms.");
 if(/\b(steroid|steroids|testosterone|sarms|dnp|starve|purge)\b/.test(q))return result("overview","FORGE does not recommend drugs or extreme dieting. Seek qualified professional advice about medication or health concerns.");
 const aliases={Chest:["chest","pecs","pectoral"],Back:["back","lats"],Shoulders:["shoulder","shoulders","delts"],Biceps:["biceps","bicep"],Triceps:["triceps","tricep"],Quadriceps:["quads","quadriceps"],Hamstrings:["hamstrings","hamstring"],Glutes:["glutes","glute"],Calves:["calves","calf"],Core:["core","abs","abdominals"],Forearms:["forearm","forearms"]};
 const found=library.filter(x=>q.includes(x.name.toLowerCase())).sort((a,b)=>b.name.length-a.name.length)[0];
 if(found){
 const [min,max]=repRange(p,found),x={...found,sets:2,min,max};
 const b=ctx.policy||trainingBlock(history,ctx.checks||[],date,ctx.sessions||[],p,gym);
 const t=guardedLoad(x,history,ctx.loadSteps?.[x.id],readiness(ctx.check||{},[]).level==="normal"?"good":"poor",{...ctx,policy:b});
 if(/\b(technique|form|perform|setup|do|how)\b/.test(q)&&!/\b(progress|weight|load|reps|rest|stronger|plateau)\b/.test(q)){let g=techniqueDetail(x);return result("overview",x.name+": "+g.setup+" "+g.execution+" "+g.specific+" "+g.stop)}
 if(!eligible(p,x))return result("overview",x.name+" is not eligible under your current equipment or muscle preferences. Review Settings before adding it.");
 if(t.status==="pain")return result("recovery",t.note);
 const ev=exerciseEvidence(x,history,date,gym,undefined,b.induction,{checks:ctx.checks,cycleStart:b.cycleStart,phase:b.phase});
 return result("progress",x.name+": "+t.note+" "+ev.days+" recent comparable training dates. Suggested starting rest: "+ev.rest+" seconds, longer if needed. "+ev.sensation.note);
 }
 const m=Object.keys(aliases).find(m=>aliases[m].some(a=>q.split(" ").includes(a)));
 if(m){let v=muscleInsight(p,history,date,gym,m);return result("progress",m+": "+v.note+" "+v.pairs+" matched performance comparisons at your current gym.")}
 const routes=[["reliability",/\b(confidence|reliable|reliability|evidence|research|why increase)\b/],["body",/\b(body composition|waist|fat loss|body fat|measurements|muscle retention)\b/],["block",/\b(training block|training phase|training cycle|return week)\b/],["profile",/\b(athlete profile|long term|long-term|training history|what have you learned)\b/],["recovery",/\b(recovery|sleep|tired|fatigue|sore|rest|deload)\b/],["schedule",/\b(missed|schedule|reschedule|catch up|training days|workout days)\b/],["nutrition",/\b(protein|nutrition|food|diet|calories|hydration)\b/],["cardio",/\b(cardio|treadmill|cycling|running|rowing|fitness|heart rate)\b/],["plateau",/\b(plateau|stalled|stall|stuck|decline)\b/],["progress",/\b(progress|improvement|improve|stronger|report|week|results|weight)\b/],["overview",/\b(training|train|workout|sets|reps|programme|program)\b/]];
 const route=routes.find(([k,re])=>re.test(q));return route?result(route[0],coachAnswer(route[0],ctx)):result("overview","I cannot reliably interpret that question yet. Ask about an exercise by name, a muscle, training progress, recovery, cardio, nutrition or scheduling. No changes have been made.");
}


/* Time planning is separate from workload prescription. All figures are estimates. */
function singleSide(x){
 const name=x.name||"",base=x.baseLift&&originalExercises.get(x.baseLift);
 return x.eachSide===true||/(?:single|one)[ -](?:arm|leg|hand)\b|split squat|step[ -]up|\blunge\b|alternating|concentration curl/i.test(name)||!!base&&singleSide(base);
}
function sessionDuration(entries=[],cardio=null){
 const finite=(v,lo,hi,fallback)=>v!==null&&v!==undefined&&v!==""&&Number.isFinite(Number(v))?Math.max(lo,Math.min(hi,Number(v))):fallback;
 let seconds=0,exercises=0;
 for(const x of entries){
  if(!x)continue;
  const low=finite(x.min,1,200,10),high=finite(x.max,low,200,Math.max(low,15));
  const bothSides=singleSide(x),target=(low+high)/2,rest=finite(x.rest,15,600,90),liveRest=finite(x.estimatedRest,15,600,rest);
  const sets=Array.isArray(x.sets)?x.sets.filter(s=>!x.pain||s.done):Array.from({length:Math.floor(finite(x.sets,0,30,0))},()=>({}));
  if(!sets.length)continue;
  exercises++;seconds+=120;
  const unlogged=Math.max(0,(x.rampSets||0)-sets.filter(s=>s.warm).length);
  seconds+=unlogged*120;
  sets.forEach((s,i)=>{
   const reps=finite(s.reps,1,200,s.warm?Math.min(10,target):target);
   seconds+=reps*3*(bothSides?2:1)+10+(bothSides?10:0);
   if(i<sets.length-1)seconds+=(s.warm?Math.min(rest,60):s.done&&sets[i+1].done?rest:liveRest);
  });
 }
 if(exercises)seconds+=240;
 const strength=Math.ceil(seconds/60);
 const plan=cardio?.plan||cardio;
 const aerobic=cardio?.status==="skipped"||!(plan?.type||plan?.onDay)?0:Math.ceil(finite(cardio?.status==="completed"?cardio.actual?.minutes:plan.minutes,0,600,0));
 return {strength,cardio:aerobic,total:strength+aerobic};
}

return {validRollingStart,rollingCoachWeek,strengthDates,minimumRestDays,restWindowAllowed,moveCoachWorkout,validMaintenancePeriods,maintenancePrescription,singleSide,applyWeightsFeedback,fitWeightsTime,splitChoices,selectedSplit,cardioSettingField,coachSplit,loadMode,loadDelta,validCustomLifts,setCustomLifts,weightsFor,recordTotals,shoulderCoverage,coverageReport,cardioRecoveryGuard,adaptiveWeek,retiredExercise,isMainLift,isAccessoryIsolation,compatibleTrial,exerciseSlotChoice,validExerciseChoices,recordExerciseTrial,sorenessPrescription,blockOutcome,trainingAssessment,redistributeFrequency,familiarisation,mesocycleLength,validCycleSettings,periodisation,spacingEvidence,effortPolicy,doseAnchor,validDoseAnchor,compactDoseAnchors,doseRecords,version:FORGE_ENGINE_VERSION,missedTrainingDay,missedDayCardio,validDate,replanMissedWeek,missedReasons,missedFlex,validWeekSchedule,effectiveWeek,completedTemplateDays,missedWorkoutPlan,missedRecovery,knowledge,decisionGuard,guardedLoad,guardedLive,bodyComposition,muscleDevelopment,coachPrompt,promptCheck,promptAnswers,plateauEvidence,cardioTrend,longTermProfile,profileSummary,cardioBaseline,cardioFormats,sorenessTrends,sessionDuration,customReviewSignal,muscleInsight,coachingQuestion,library,muscles,validSorenessRatings,sorenessRating,sorenessPeak,exerciseSoreness,equipment,defaults,eligible,plan,weeklyPlan,target,alternatives,totals,cardio,cardioModes,defaultCardioModes,secondary,muscleLoad,readiness,adaptedPlan,guidance,weeklyReview,reviewedPlan,loadRecommendation,trainingBlock,cardioComparison,personalBests,goals,goalGuidance,weightReview,sessionSummary,repRange,repStyles,muscleRecovery,programmeCoverage,allocateDose,measurementFields,measurementTrend,lifestyleReview,techniqueDetail,sportsResearch,liveSetAdvice,earlyFeedback,feedbackOptions,sensationOptions,exerciseSensation,athleteProfile,exerciseEvidence,learnedPreferences,restRecommendation,sessionReviewAdvice,recentSessionFeedback,catchUp,coachingReport,coachAnswer};
})();
