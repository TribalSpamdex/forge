const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const logTrainingWeek = require('./logged-training-week.cjs');
const E = new Function(fs.readFileSync(path.join(__dirname, '../engine.js'), 'utf8') + ';return Forge')();

// One independent week per seeded profile. The separate annual test exercises history and adaptation.
function profileFor(id) {
  let seed = (id + 41011) * 98317 >>> 0;
  function roll() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  }
  const pick = options => options[Math.floor(roll() * options.length)];
  const profile = E.defaults();
  profile.days = [0, 1, 2, 3, 4, 5, 6].map(day => [roll(), day])
    .sort((a, b) => a[0] - b[0]).slice(0, pick([1, 2, 3, 4, 5])).map(entry => entry[1]).sort();
  profile.minutes = pick([20, 25, 30, 40, 45, 50, 55, 60, 65, 70, 75, 90, 100, 120]);
  profile.goal = pick(E.goals);
  profile.experience = pick(['new', 'experienced']);
  profile.repStyle = pick(['auto', 'moderate', 'higher']);
  for (const muscle of E.muscles) {
    profile.muscles[muscle] = pick(['develop', 'develop', 'develop', 'priority', 'maintain', 'exclude']);
  }
  profile.equipment = profile.equipment.filter(() => roll() < 0.75);
  if (!profile.equipment.length) profile.equipment = [pick(E.equipment)];
  const exerciseIds = max => Array.from({ length: Math.floor(roll() * max) }, () => pick(E.library).id);
  profile.unavailable = exerciseIds(9);
  profile.excluded = exerciseIds(8);
  profile.preferred = exerciseIds(7);
  return profile;
}

function simulate(id, totals) {
  const profile = profileFor(id);
  const week = E.weeklyPlan(profile);
  assert.deepEqual(week.map(row => row.day).sort(), profile.days);
  assert(!week.some(row => row.items.length === 0) || week.every(row => row.items.length <= 1),
    'Empty training day with work available to redistribute');
  for (const { items } of week) {
    const minutes = E.sessionDuration(items).strength;
    assert(Number.isFinite(minutes) && minutes >= 0 && minutes <= profile.minutes);
    assert.equal(new Set(items.map(x => x.id)).size, items.length);
    for (const x of items) {
      assert(E.eligible(profile, x) && !E.retiredExercise(x));
      assert.deepEqual([x.min, x.max], E.repRange(profile, x));
      assert(Number.isSafeInteger(x.sets) && x.sets >= 1 && x.sets <= 8);
      totals.sets += x.sets;
    }
    if (items.length) totals.sessions++;
    else totals.empty++;
    totals.minutes += minutes;
  }
  if (workerData.logWeek) logTrainingWeek(E, profile, id, totals);
  totals.users++;
}

if (!isMainThread) {
  const totals = { users: 0, sessions: 0, empty: 0, sets: 0, minutes: 0 };
  if (workerData.logWeek) Object.assign(totals, {
    strengthSessions: 0, loggedSets: 0, strengthMinutes: 0, cardioSessions: 0, cardioMinutes: 0, userChoice: 0
  });
  for (let id = workerData.start; id < workerData.users; id += workerData.workers) {
    try { simulate(id, totals); }
    catch (error) { throw new Error('Profile seed ' + id + ': ' + error.message, { cause: error }); }
  }
  parentPort.postMessage(totals);
} else {
  const logWeek = process.argv.includes('--log-week');
  const users = Number(process.env.FORGE_USERS || 100000);
  const workers = Math.min(users, Number(process.env.FORGE_STRESS_WORKERS || 3));
  assert(Number.isSafeInteger(users) && users > 0 && Number.isSafeInteger(workers) && workers > 0);
  const runs = Array.from({ length: workers }, (_, start) => new Promise((resolve, reject) => {
    const worker = new Worker(__filename, { workerData: { start, workers, users, logWeek } });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', code => { if (code) reject(Error('Worker exited with code ' + code)); });
  }));
  Promise.all(runs).then(rows => {
    const total = Object.fromEntries(Object.keys(rows[0]).map(key => [key, rows.reduce((n, r) => n + r[key], 0)]));
    assert.equal(total.users, users);
    if (logWeek) total.simulatedHours = (total.strengthMinutes + total.cardioMinutes) / 60;
    console.log(JSON.stringify({ version: E.version, ...total, plannedStrengthHours: total.minutes / 60 }, null, 2));
  }).catch(error => { console.error(error); process.exitCode = 1; });
}
