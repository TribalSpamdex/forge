const assert = require("node:assert/strict");
const fs = require("node:fs");
const E = new Function(fs.readFileSync(__dirname + "/../engine.js", "utf8") + ";return Forge")();
const profile = E.defaults(), today = "2026-12-07";
const dates = ["2026-11-10", "2026-11-17", "2026-11-24", "2026-12-01"];
const press = E.library.find(x => x.id === "seated-chest-press");
function exposure(x, i, reps, weight = 40) {
  return {id:x.id, date:dates[i], gymId:"main", complete:true,
    sets:reps.map(n => ({done:true, warm:false, weight, reps:n, rir:2}))};
}
function checkTrend(x, history, expected) {
  assert.equal(E.plateauEvidence(x, history, today).status, expected);
  const insight = E.muscleInsight(profile, history, today, "main", x.muscle);
  const group = E.longTermProfile(history, [], [], [], today).groups[x.muscle];
  if (expected === "progressing") {
    assert.equal(insight.up, 3);
    assert.equal(group.up, 3);
  } else if (expected === "declining") {
    assert.equal(insight.down, 3);
    assert.equal(group.down, 3);
  }
}
const improved = dates.map((_, i) => exposure(press, i, [12, 9 + i, 8 + i]));
checkTrend(press, improved, "progressing");
checkTrend(press, dates.map((_, i) => exposure(press, i, [12, 12 - i, 11 - i])), "declining");
checkTrend(press, dates.map((_, i) => exposure(press, i, [12, 10, 8])), "plateau");
checkTrend(press, dates.map((_, i) => exposure(press, i, [12, 8 + i, 12 - i])), "mixed");
const assist = E.library.find(x => x.id === "assisted-pull-up");
const lessHelp = dates.map((_, i) => {
  const row = exposure(assist, i, [12, 10, 8]);
  row.sets[2].weight -= i * 2;
  return row;
});
checkTrend(assist, lessHelp, "progressing");
for (const change of [
  h => h.sets.pop(), h => { h.sets[2].rir = ""; }, h => { h.sets[2].rir = 8; },
  h => { h.sets[2].reps = 6; h.sets[2].weight = 45; },
  h => { h.complete = false; }, h => { h.gymId = "gym-2"; }
]) {
  const changed = structuredClone(improved);
  change(changed[2]);
  assert.equal(E.plateauEvidence(press, changed, today).status, "learning");
}
const warmups = improved.map(h => ({...h, sets:[{done:true, warm:true, weight:10, reps:10, rir:""}, ...h.sets]}));
checkTrend(press, warmups, "progressing");
const lift = {...press, min:8, max:12, sets:2, rir:2};
const prior = dates.slice(-2).map((_, i) => exposure(press, i+2, [12,12]));
const context = {date:today, p:profile, policy:{phase:"build", learning:false, buildWeeks:2}, check:{}, gym:"main", checks:[], sessions:[]};
assert.equal(E.guardedLoad(lift, prior, 2, "good", {...context, history:prior}).suggested, 42);
const partial = prior.map(h => ({...h, complete:false}));
assert.equal(E.guardedLoad(lift, partial, 2, "good", {...context, history:partial}).suggested, null);
console.log("PASS whole-exercise progress, mixed sets, assistance, incomplete evidence and partial-session load gate");
