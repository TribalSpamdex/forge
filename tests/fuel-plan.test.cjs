// Run from a checkout with Node. Set FUEL_PREVIOUS to compare a prior app as well.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../fuel'),key='fuel.state.v1';
function boot(directory,store){
 const elements={view:{},nav:{},data:{}};
 const document={
  getElementById:id=>elements[id]||null,querySelector:()=>null,addEventListener(){},
  documentElement:{classList:{add(){}}}
 };
 let failed=false;
 const context=vm.createContext({
  document,window:{addEventListener(){},scrollTo(){},scrollY:0},navigator:{},sessionStorage:{getItem:()=>null},
  localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){if(failed)throw Error('No room');store.set(k,v)}},
  setInterval(){},confirm(){return true}
 });
 const run=source=>vm.runInContext(source,context);
 const read=file=>fs.readFileSync(path.join(directory,file),'utf8');
 run(read('recipes.js'));run(read('nutrition.js'));
 run(read('index.html').split('<script>').pop().split('</script>')[0]);
 return {run,elements,failSave:()=>{failed=true},read:expr=>JSON.parse(run('JSON.stringify('+expr+')'))};
}
const store=new Map([['forge.local.v1','untouched']]);
const before=boot(process.env.FUEL_PREVIOUS||root,store);
before.run(`state.protein=200;generate();openMeal(0);toggleFavourite();closeDetail();
 state.weigh=[{date:fuelToday(),kg:77.5}];
 state.nutritionChecks=[{date:fuelToday(),followed:true,hunger:3,fatigue:2}];
 state.phases=[{from:fuelToday(),to:FuelNutrition.shift(fuelToday(),27),goal:"maintain",rate:0}];
 state.excluded=[Object.keys(FOOD).find(k=>!batches().some(([r])=>k in r.ingredients))];
 check(Object.keys(state.week.b.ingredients).find(k=>k!=="water"),true);`);
const saved=store.get(key),app=boot(root,store),{read,run,elements}=app;
assert.equal(store.get(key),saved);assert.deepEqual(read('state'),JSON.parse(saved));
const view=()=>elements.view.innerHTML;
assert.equal(elements.nav.innerHTML.match(/<button /g).length,5);
for(let i=0;i<7;i++){
 run('setDay('+i+')');before.run('setDay('+i+')');
 assert.deepEqual(read('dayMeals(day)'),before.read('dayMeals(day)'));
 const m=read('sum(dayMeals(day)).map(fmt)');
 assert(view().includes(m[0]+' <span>kcal'));
 assert.equal(view().includes('class="shortfall"'),run('sum(dayMeals(day))[1]<state.protein'));
 assert.equal(view().match(/class="mealShell"/g).length,4);
 for(let j=0;j<4;j++){
  run('openMeal('+j+')');assert.match(view(),/Ingredients/);
  assert.equal(run('factor()'),j===1?[2,2,3,3,3,2,2][i]:7);run('closeDetail()');
 }
}
const amounts=read('batches().map(([r,n])=>[r.ingredients,n])');
const totals={};
for (const [items,n] of amounts)for (const [k,g] of Object.entries(items))if(k!=='water')totals[k]=(totals[k]||0)+g*n;
run('navigate("Shopping")');
assert.equal((view().match(/type="checkbox"/g)||[]).length,Object.keys(totals).length);
assert(view().includes('1 of '+Object.keys(totals).length+' ticked'));
for(const [k,g] of Object.entries(totals))assert(view().includes('<span class="grow">'+run('esc(name("'+k+'"))')+'</span><strong>'+run('amount('+g+')')+'</strong>'));
run('navigate("Prep")');assert.equal(view().match(/name="prep"/g).length,6);
run('navigate("Nutrition")');assert.match(view(),/77.5 kg/);
run('navigate("Settings")');assert.equal(view().match(/name="settings"/g).length,3);assert.doesNotMatch(view(),/Check for updates|updateButton/);
elements.recipeList={};run('navigate("Recipes");filter="Favourites";drawList()');
assert.equal(elements.recipeList.innerHTML.match(/class="meal recipe"/g).length,1);
run('openRecipe(state.favourites[0]);closeDetail()');
assert.equal(store.get(key),saved);
run('navigate("Plan");setDay(2);changeMeal(1)');
const changed=read('state');
assert.notEqual(changed.week.l[1].id,JSON.parse(saved).week.l[1].id);
assert.deepEqual(changed.week.l[0],JSON.parse(saved).week.l[0]);
assert.deepEqual(changed.week.l[2],JSON.parse(saved).week.l[2]);
const afterSwap=store.get(key);
app.failSave();
run('openMeal(0);toggleFavourite();changeMeal(0);closeDetail();check("banana",true);reset()');
assert.equal(store.get(key),afterSwap);assert.deepEqual(read('state'),changed);
assert.match(view(),/Could not save/);
assert.equal(store.get('forge.local.v1'),'untouched');
const broken=new Map([[key,'{"week":{"l":null}}']]);
const recover=boot(root,broken);recover.run('navigate("Settings")');
assert.match(recover.elements.view.innerHTML,/Export original data/);
assert.equal(broken.get(key),'{"week":{"l":null}}');
console.log('PASS saved plan, seven days, 28 meal views, all batch quantities, favourites, nutrition, settings, lunch swap, failed saves and data isolation');
