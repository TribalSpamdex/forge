/* FORGE v0.1.0 – original deterministic coaching rules */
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
const library=rows.flatMap(([muscle,pattern,equipment,names])=>names.split("|").map(name=>({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,muscle,pattern,equipment})));
const muscles=[...new Set(library.map(x=>x.muscle))],equipment=[...new Set(library.map(x=>x.equipment))];
const defaults=()=>({name:"",age:"",weight:"",height:"",experience:"new",work:"active",minutes:45,cardio:20,days:[1,2,4,5],muscles:Object.fromEntries(muscles.map(m=>[m,"develop"])),equipment:[...equipment],excluded:[],preferred:[],unavailable:[]});
const eligible=(p,x)=>p.muscles[x.muscle]&&p.muscles[x.muscle]!=="exclude"&&p.equipment.includes(x.equipment)&&!p.excluded.includes(x.id)&&!(p.unavailable||[]).includes(x.id);
const rank=(p,x)=> (p.preferred.includes(x.id)?100:0)+({Machine:8,Cable:7,Dumbbells:6,Smith:5,Barbell:4,Bands:3,Bodyweight:2}[x.equipment]||0);
function plan(p,day){
 const idx=p.days.indexOf(day);if(idx<0)return [];
 const hasLower=muscles.some(m=>library.some(x=>x.muscle===m&&x.pattern==="lower"&&eligible(p,x)));
 const hasUpper=library.some(x=>x.pattern!=="lower"&&eligible(p,x));
 let group=hasLower&&hasUpper?(idx%2===0?["push","pull","core"]:["lower","core"]):hasLower?["lower","core"]:idx%2===0?["push","core"]:["pull","core"];
 if(!library.some(x=>group.includes(x.pattern)&&eligible(p,x)))group=hasLower?["lower","core"]:["push","pull","core"];
 let pool=library.filter(x=>group.includes(x.pattern)&&eligible(p,x)).sort((a,b)=>rank(p,b)-rank(p,a));
 let unique=[...new Set(pool.map(x=>x.muscle))].sort((a,b)=>Number(p.muscles[b]==="priority")-Number(p.muscles[a]==="priority"));
 let limit=Math.max(2,Math.min(7,Math.floor(Number(p.minutes)/7))),out=[];
 for(const m of unique){if(out.length>=limit)break;let a=pool.filter(x=>x.muscle===m),i=idx>=2&&a.length>1&&!p.preferred.includes(a[0].id)?1:0;out.push(a[i]);}
 for(const m of unique){if(out.length>=limit)break;if(p.muscles[m]==="maintain"||m==="Core"||p.experience==="new")continue;let x=pool.find(x=>x.muscle===m&&!out.some(o=>o.id===x.id));if(x)out.push(x);}
 return out.map(x=>({...x,sets:p.muscles[x.muscle]==="maintain"||p.experience==="new"?2:3,min:10,max:15}));
}
function target(x,history,recovery="good"){
 let last=history.slice().reverse().find(h=>h.id===x.id&&h.sets.some(s=>s.done&&!s.warm));
 if(!last)return {weight:null,note:"Choose a manageable load leaving 2–3 repetitions in reserve."};
 let work=last.sets.filter(s=>s.done&&!s.warm),w=Number(work[0].weight), same=work.every(s=>Number(s.weight)===w);
 if(last.pain)return {weight:null,note:"Pain reported previously. Do not repeat painful movement; choose an alternative or get professional advice."};
 if(recovery==="poor")return {weight:w,note:"Poor recovery: keep effort easy, reduce sets or rest."};
 if(same&&w>0&&work.length>=x.sets&&work.every(s=>Number(s.reps)>=x.max&&s.rir!==""&&s.rir!=null&&Number(s.rir)>=2))return {weight:w,note:"All targets met with reserve. Consider the smallest available increase (about 2–5%) if technique remains good."};
 return {weight:w,note:"Match or improve repetitions at controlled effort; no forced increase."};
}
const alternatives=(p,x)=>library.filter(y=>y.id!==x.id&&y.muscle===x.muscle&&eligible(p,y)).sort((a,b)=>rank(p,b)-rank(p,a));
const totals=sets=>sets.filter(s=>s.done&&!s.warm).reduce((a,s)=>({sets:a.sets+1,reps:a.reps+Number(s.reps),volume:a.volume+Number(s.weight)*Number(s.reps)}),{sets:0,reps:0,volume:0});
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
function cardio(p,recovery,history=[],day=1,lower=false){
 const available=Array.isArray(p.cardioEquipment)?p.cardioEquipment:defaultCardioModes;
 const cap=Math.max(0,Math.min(120,Number(p.cardio)||0)),easy=recovery==="poor"||lower||p.work==="manual";
 let pool=cardioModes.filter(x=>available.includes(x.type)&&(!easy||x.low)&&(p.experience!=="new"||x.type!=="Treadmill running"));
 if(!pool.length||cap===0)return {type:null,minutes:0,effort:"easy",setting:"",note:cap===0?"Cardio disabled.":"No suitable cardio available for current recovery. Rest or adjust settings."};
 const recent=history.slice(-4).reverse(),last=recent[0]?.type,start=(day+6)%7;
 const score=x=>(x.type===last?14:0)+recent.filter(h=>h.type===x.type).length*3+(cardioModes.indexOf(x)-start+cardioModes.length)%cardioModes.length;
 pool.sort((a,b)=>score(a)-score(b));const x=pool[0];
 return {type:x.type,minutes:recovery==="poor"?Math.min(10,cap):lower?Math.min(20,cap):cap,effort:easy?"easy":"moderate",setting:x.setting,note:recovery==="poor"?"Gentle movement only, or rest.":lower?"Keep effort easy after lower-body training.":p.work==="manual"?"Keep effort easy to account for physical work.":"Steady conversational effort; no all-out intervals."};
}
return {library,muscles,equipment,defaults,eligible,plan,target,alternatives,totals,cardio,cardioModes,defaultCardioModes};
})();
