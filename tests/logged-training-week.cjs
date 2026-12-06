// Drive the adaptive planner with one check-in per day and append that day's completed work.
const assert = require('node:assert/strict');
const dates = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];

module.exports = function logTrainingWeek(E, profile, id, totals) {
  const history = [], sessions = [], checks = [], cardio = [];
  const zero = Object.fromEntries(E.muscles.map(m => [m, 0]));
  const gym = 'main';
  profile.cardioMode = ['coach', 'custom', 'on-day'][id % 3];
  profile.cardio = 30;
  profile.customCardio = [{ type: 'Exercise bike', minutes: 25 }];

  for (const [i, date] of dates.entries()) {
    const day = (i + 1) % 7;
    const muscle = E.muscles[(id + i) % E.muscles.length];
    const severity = (id + i * 13) % 31 === 0 ? 8 : (id + i * 7) % 13 === 0 ? 5 : 0;
    const check = {
      date, detailed: true, ill: (id + i * 7) % 197 === 0, sleep: 7.5,
      fatigue: (id + i * 3) % 27 === 0 ? 'high' : 'normal', workload: 'normal',
      soreness: severity >= 7 ? 'high' : severity >= 4 ? 'normal' : 'low',
      muscleSoreness: { ...zero, [muscle]: severity }
    };
    const recent = checks.slice(-3);
    check.level = E.readiness(check, recent).level;
    checks.push(check);
    const plan = profile.days.includes(day)
      ? E.adaptedPlan(profile, day, history, check, recent, date, checks, gym, sessions) : [];
    assert(!check.ill || !plan.length);
    assert.equal(new Set(plan.map(x => x.id)).size, plan.length);

    const entries = plan.map((x, j) => {
      assert(E.eligible(profile, x) && E.exerciseSoreness(x, check) < 7);
      assert(x.min <= x.max && Number.isInteger(x.sets) && x.sets > 0 && x.sets <= 8);
      const sets = Array.from({ length: x.sets }, (_, k) => ({
        done: true, warm: false, weight: 10 + ((id * 3 + j * 11) % 24) * 2.5,
        reps: x.min + (id + j + k) % (x.max - x.min + 1), rir: x.rir
      }));
      history.push({ id: x.id, date, gymId: gym, sets, complete: true, prescribedSets: x.sets,
        adapted: !!x.adapted, support: !!x.support, feedback: 'right' });
      return { ...x, sets };
    });
    if (entries.length) {
      const stats = E.totals(entries.flatMap(x => x.sets));
      assert(stats.volume >= 0 && stats.reps > 0);
      sessions.push({ date, day, gymId: gym, kind: 'planned', ...stats, complete: true, cardioMinutes: 0 });
      totals.strengthSessions++;
      totals.loggedSets += stats.sets;
      totals.strengthMinutes += E.sessionDuration(entries).strength;
    }
    const c = E.cardio(profile, check.level === 'normal' ? 'good' : 'poor', cardio, day,
      entries.some(x => x.pattern === 'lower'), { date, gymId: gym, check, checks, sessions,
        strength: !!entries.length, allHistory: cardio });
    assert(Number.isFinite(c.minutes) && c.minutes >= 0 && c.minutes <= 120);
    if (profile.cardioMode === 'on-day' && c.minutes > 0) {
      assert(c.onDay && !c.type);
      totals.userChoice++;
    }
    if (!check.ill && c.minutes > 0 && (c.type || c.onDay)) {
      cardio.push({ date, gymId: gym, type: c.type || 'Exercise bike', minutes: c.minutes });
      totals.cardioSessions++;
      totals.cardioMinutes += c.minutes;
    }
  }
};
