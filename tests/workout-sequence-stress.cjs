const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require(process.env.FORGE_PLAYWRIGHT || 'playwright');

const root = path.resolve(__dirname, '..');
const server = http.createServer((req, res) => {
  const {pathname} = new URL(req.url, 'http://localhost');
  const file = path.join(root, pathname === '/' ? 'index.html' : pathname);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader('Content-Type', file.endsWith('.js') ? 'application/javascript' : 'text/html');
  res.end(fs.readFileSync(file));
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({executablePath:process.env.FORGE_CHROME,args:['--no-sandbox']});
  try {
    const page = await browser.newPage({viewport:{width:393,height:852},timezoneId:'Europe/London'});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d => d.accept());
    await page.clock.setFixedTime(new Date('2026-12-14T12:00Z'));
    await page.goto('http://127.0.0.1:' + server.address().port);
    const results = await page.evaluate(() => {
      // Drive the scheduler through a season of mostly ordinary attendance. The
      // independent expectation advances once per logged strength workout.
      const DateBeforeTest = Date;
      let clock;
      // Use the real scheduling and storage handlers. Individual UI workflows
      // below cover rendering and controls, separately from this date matrix.
      const originalRender=render;render=()=>{};
      const field=(id,value)=>{
        let input=document.getElementById(id);
        if(!input){input=document.createElement('input');input.id=id;document.body.append(input)}
        input.value=String(value);
      };
      window.Date = class extends DateBeforeTest {
        constructor(...args) { super(...(args.length ? args : [clock])); }
        static now() { return clock; }
      };
      const totals = {profiles:0,calendarDays:0,workouts:0,misses:0,holidaySlots:0,substitutions:0,reportedMisses:0,backupChecks:0};
      const failures = [];
      try {
        for (let mask=1; mask<127; mask++) {
          const order = [1,2,3,4,5,6,0].filter(day=>mask & (1<<day));
          totals.profiles++;
          clock = DateBeforeTest.parse('2026-12-14T12:00Z');
          state = {...initial(),profile:{...E.defaults(),name:'Sequence stress',days:order,splitPreference:'ppl'},walkthroughOnLaunch:false};
          const first = today();
          // All patterns cross New Year and the UK spring clock change.
          const from = ownDay(first,35 + mask % 6), to = ownDay(from,5);
          const queue=Array.from({length:200},(_,i)=>order[i%order.length]);
          let started=false;
          for (let i=0; i<112; i++) {
            clock = DateBeforeTest.parse(first+'T12:00Z') + i*86400000;
            const date=today(), day=new Date().getDay();
            totals.calendarDays++;
            if (i===28) state.timeAway=[{from,to,move:false}];
            let actual = dayEntry(day);
            if (date>=from && date<=to) {
              if (order.includes(day)) totals.holidaySlots++;
              if (actual) throw Error('Workout scheduled on holiday '+date);
              continue;
            }
            if (!order.includes(day)) {
              if (actual) throw Error('Unexpected workout on rest date '+date);
              continue;
            }
            if (!actual) throw Error('Missing weights slot '+date);
            let expected = queue[0];
            if (workoutDay(actual)!==expected) {
              failures.push({mask,date,expected,actual:workoutDay(actual),from,to});
              break;
            }
            if (started && (i*17+mask)%43===0) {totals.misses++;continue;}
            if (started && mask%3===0 && (i+mask)%47===0 && !weekSchedule().missed.length) {
              field('missedDate',date);field('missedReason','work');field('missedFlex','fixed');
              const history=JSON.stringify(state.sessions);
              reportMissedWorkout();
              if (!weekSchedule().missed.some(m=>m.date===date)||history!==JSON.stringify(state.sessions))throw Error('Miss altered completed work or failed at '+date);
              totals.reportedMisses++;continue;
            }
            if (started && order.length>=2 && mask%2===0 && (i+mask)%37===0) {
              const selected=queue.findIndex((id,index)=>index>0&&id!==queue[0]);
              const chosen=queue[selected];field('substituteDay',chosen);
              const week=coachBaseSchedule(date),done=E.completedTemplateDays(week,state.sessions,state.history,date);
              const remaining=week.entries.filter(e=>e.date>=date&&!done.has(e.day)).length+
                week.dropped.filter(id=>!week.omitted?.includes(id)&&!done.has(id)).length;
              const end=Math.max(remaining,selected+1);
              const history=JSON.stringify(state.sessions);
              substituteWorkout();
              if(history!==JSON.stringify(state.sessions))throw Error('Replacement altered completed history');
              const displaced=queue.shift();queue.splice(selected-1,1);queue.unshift(chosen);queue.splice(end-1,0,displaced);
              expected=queue[0];actual=dayEntry(day);totals.substitutions++;
              if(workoutDay(actual)!==expected)throw Error('Wrong substitute at '+date+' in '+mask);
            }
            const seq=unfinishedSequence();
            if(seq) state.coachSequence=seq; // Captured at workout start in the app.
            state.sessions.push({date,kind:'planned',day:expected,scheduleDay:actual.day,sets:3,reps:24,
              volume:480,cardioMinutes:0,coachSchedule:coachPreferences()});
            started=true;queue.shift();totals.workouts++;
            if (i%11===0) {
              const copy=JSON.parse(JSON.stringify(state));
              if(!validBackup(copy)) throw Error('Invalid backup '+date);
              state=copy;totals.backupChecks++;
            }
          }
        }
      } finally {
        window.Date=DateBeforeTest;render=originalRender;
        for(const id of ['missedDate','missedReason','missedFlex','substituteDay'])document.getElementById(id)?.remove();
      }
      return {totals,failureCount:failures.length,firstFailures:failures.slice(0,5)};
    });
    console.log(JSON.stringify(results));
    assert.equal(results.failureCount,0);
    const edge = async (name, action) => {
      await page.evaluate(()=>{
        document.querySelectorAll('dialog[open]').forEach(d=>d.close());
        state={...initial(),profile:{...E.defaults(),name:'Fixture',days:[1,2,3,4,5],splitPreference:'ppl'},walkthroughOnLaunch:false};
        for(const m of E.muscles)state.profile.muscles[m]='develop';
        state.checkins=[{date:today(),level:'normal',sleep:8,fatigue:'normal',workload:'normal',soreness:'low',ill:false,detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
        coachMoveOffset=0;save();go('Train');
      });
      try {
        const issue=await page.evaluate(action);
        assert.equal(issue,null,JSON.stringify(issue));
        assert(await page.evaluate(()=>validBackup(state)));
        console.log('PASS '+name);
      } catch(error) {console.error('FAIL '+name,error.message);process.exitCode=1;}
    };
    await edge('manually moving Push before darts survives holiday cancellation and reload',()=>{
      state.timeAway=[{from:'2026-12-15',to:'2026-12-15',move:false}];save();go('Train');
      const prior=JSON.stringify([state.history,state.sessions,state.profile]);
      document.getElementById('coachMove4').value='2026-12-16';moveCoachDay(4);
      removeTimeAway('2026-12-15');state=JSON.parse(localStorage.getItem(KEY));
      const rows=coachSchedule(today()).entries;
      const moved=rows.find(e=>e.date==='2026-12-16'),eve=rows.find(e=>e.date==='2026-12-17');
      if(!moved||!eve||workoutDay(moved)!==4||workoutDay(eve)!==3||!rows.some(e=>e.day===2&&e.date==='2026-12-15'))return rows;
      return prior===JSON.stringify([state.history,state.sessions,state.profile])?null:'History or split changed';
    });
    await edge('future calendar preserves the next Pull after a booked holiday',()=>{
      state.sessions=[{date:today(),kind:'planned',day:1,sets:3,reps:24,volume:500,cardioMinutes:0,coachSchedule:coachPreferences()}];
      state.timeAway=[{from:'2026-12-15',to:'2026-12-17',move:false}];
      const before=JSON.stringify(state);
      const friday=coachSchedule('2026-12-18').entries.find(e=>e.date==='2026-12-18');
      const monday=coachSchedule('2026-12-21').entries[0];
      return workoutDay(friday)===2&&workoutDay(monday)===3&&before===JSON.stringify(state)?null:[friday,monday];
    });
    await edge('the next workout remains visible across consecutive long holidays',()=>{
      state.timeAway=[{from:'2026-12-14',to:'2026-12-27',move:false},{from:'2026-12-28',to:'2027-01-18',move:false}];
      const e=nextCoachSlot();
      return e?.date==='2027-01-19'?null:e||'No next workout';
    });
    await edge('a workout logged early only consumes one occurrence across Monday',()=>{
      const log={date:today(),kind:'planned',day:5,scheduleDay:5,sets:3,reps:24,volume:500,cardioMinutes:0,coachSchedule:coachPreferences()};
      state.sessions=[log];state.coachSequence=newSequence('2026-12-15',[],2);
      const todayRows=coachSchedule(today()).entries;
      const next=coachSchedule('2026-12-21').entries[0];
      // Tuesday, Wednesday and Thursday can still be trained. Friday was done on Monday.
      return workoutDay(next)===5?null:[todayRows,next];
    });
    await edge('a flexible miss that fits this week preserves next week’s manual darts swap',()=>{
      const previous='2026-12-11',id='seated-chest-press';
      state.history=[{date:previous,id,sets:[{done:true,warm:false,weight:40,reps:12,rir:2}]}];
      state.sessions=[{date:previous,day:5,kind:'planned',sets:1,reps:12,volume:480,cardioMinutes:0,coachSchedule:coachPreferences()}];
      state.dailySteps={[previous]:8741};save();
      setCoachMoveWeek(1);
      document.getElementById('coachMove4').value='2026-12-23';moveCoachDay(4);
      toggleMissedWorkout();document.getElementById('missedFlex').value='flexible';reportMissedWorkout();
      const current=weekSchedule(),next=coachSchedule('2026-12-21');
      const wed=next.entries.find(e=>e.date==='2026-12-23'),thu=next.entries.find(e=>e.date==='2026-12-24');
      return current.entries.length===5&&workoutDay(wed)===4&&workoutDay(thu)===3?null:[current.entries,next.entries];
    });
    const snapshot=()=>page.evaluate(()=>({
      history:state.history,sessions:state.sessions,steps:state.dailySteps,days:p().days,
      calendar:state.weekSchedules,sequence:state.coachSequence,forecast:coachSchedule('2026-12-21').entries
    }));
    const before=await snapshot();
    const downloaded=page.waitForEvent('download');await page.evaluate(()=>exportData());
    const backup=fs.readFileSync(await (await downloaded).path(),'utf8');
    assert.equal(JSON.parse(backup).history[0].sets[0].weight,40);
    await page.reload();assert.deepEqual(await snapshot(),before);
    await page.evaluate(async contents=>{
      state=initial();save();await restore(new File([contents],'test-backup.json',{type:'application/json'}));
    },backup);
    assert.deepEqual(await snapshot(),before);
    assert.equal(await page.evaluate(()=>validBackup(state)),true);
    console.log('PASS real export, reload and restore preserve the manual swap, logged weight, reps, volume and steps');
    await edge('a long imported queue remains a valid backup when a change would overflow it',()=>{
      state.coachSequence=newSequence(today(),Array.from({length:80},()=>({day:1})),1);
      save();go('Train');
      const before=localStorage.getItem(KEY);
      document.getElementById('substituteDay').value='2';substituteWorkout();
      return validBackup(state)&&before===localStorage.getItem(KEY)?null:'Oversized rotation was saved';
    });
    assert.deepEqual(errors,[]);
  } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
