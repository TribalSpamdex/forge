// DOM-independent checks for Settings rendering and the existing save handlers.
const assert = require('node:assert/strict');
const {shell} = require('./in-place-upgrade.cjs');
const app = shell(false);
const run = app.run;
const html = () => run('app.innerHTML');
const openingTags = () => html().match(/<details\b[^>]*>/g) || [];
const visibleSections = () => openingTags().filter(tag => /\sopen\b/.test(tag));
const ids = () => Array.from(html().matchAll(/\sid="([^"]+)"/g), match => match[1]);

run(`Object.assign(state.profile,{name:"Demo",days:[1,2,3,4,5],splitPreference:"ppl",minutes:70});
     state.walkthroughOnLaunch=false;save();`);
const saved = app.raw, writes = app.writes.length;
run('go("Settings")');
assert.deepEqual(visibleSections(), []);
assert.equal(openingTags().filter(tag => tag.includes('name="settingsMain"')).length, 11);
assert(html().indexOf('Check for updates') < html().indexOf('<details'));
assert.match(html(), /Push \/ pull \/ legs/);
assert.match(html(), /5 days/);
assert.equal(new Set(ids()).size, ids().length);
for (const key of ['name','age','height','weight','work','experience','goal','weightGoal','repStyle','minutes','cardioTarget','trainingDaysError','gymName','newGym','shareFallback','resetConfirm','fullResetButton']) {
 assert(ids().includes(key), 'Missing control '+key);
}
assert.match(html(), /id="fullResetButton" disabled/);
assert.match(html(), /id="backupPrefs"[\s\S]*Export backup[\s\S]*Restore backup[\s\S]*id="resetOptions"[\s\S]*Full app reset/);
assert.equal(app.writes.length, writes);
assert.equal(app.raw, saved);

// Supply the open state normally managed by native details on the phone.
run('document.getElementById("dayPrefs").open=true;trainingFrequency(4)');
assert.equal(visibleSections().length, 1);
assert.match(visibleSections()[0], /id="dayPrefs"/);
assert.equal(JSON.parse(app.raw).profile.days.length, 4);
run(`document.getElementById("dayPrefs").open=false;
     document.getElementById("gymPrefs").open=true;
     document.getElementById("gymEquipment").open=true;
     toggleEquip("Dumbbells")`);
assert.equal(visibleSections().length, 2);
assert(!JSON.parse(app.raw).profile.equipment.includes('Dumbbells'));
run('toggleEquip("Dumbbells")');
assert(JSON.parse(app.raw).profile.equipment.includes('Dumbbells'));
assert.equal(JSON.parse(app.raw).profile.splitPreference,'ppl');
assert(run('validBackup(state)'));
console.log('PASS collapsed Settings, original profile inputs, protected reset and keeping training and gym sections open through edits.');
