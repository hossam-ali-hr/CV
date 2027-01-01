/* End-of-service settlement for Qatar. Pure arithmetic: no storage, no network. */
(function (root) {
  'use strict';
  const base = typeof module === 'object' && module.exports ? require('./entitlements-core.js') : root.HRCalculator;
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const stamp = s => Date.parse(s + 'T00:00:00Z');
  const nextDay = s => new Date(stamp(s) + 864e5).toISOString().slice(0, 10);
  const REASONS = ['resignation', 'employer', 'expiry', 'dismissal'];

  // Whole years, months and days between two dates; the end is exclusive.
  function span(a, b) {
    const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number);
    let months=(y2-y1)*12+m2-m1;
    const anchor=n=>Date.UTC(y1,m1-1+n,Math.min(d1,new Date(Date.UTC(y1,m1+n,0)).getUTCDate()));
    if(anchor(months)>stamp(b))months--;
    return {years:Math.floor(months/12),months:months%12,days:(stamp(b)-anchor(months))/864e5};
  }

  function settle(raw) {
    const d = { reason: 'resignation', allowances: 0, eosDays: 21, excludedDays: 0, leaveOn: false, leaveMode: 'known', leaveDays: 0, leaveFrom: 'hire', lastReturn: '', under5: 21, after5: 28, taken: 0,
      salaryOn: false, salaryDays: 0, noticeOn: false, noticeMode: 'employer', noticeServed: 0, extraOn: false, ticket: 0, other: 0, deductOn: false, deductions: 0, ...raw };
    const fail = (field, code) => { const e = new Error(code); e.field = field; e.code = code; throw e; };
    const number = (key, min, max) => { const v = d[key] === '' || d[key] == null ? NaN : Number(d[key]); if (!Number.isFinite(v) || v < min || v > max) fail(key, 'number'); d[key] = v; };
    for (const key of ['start', 'end']) if (!base.validDate(d[key]) || d[key] < '1950-01-01') fail(key, 'date');
    if (d.end < d.start) fail('end', 'order');
    if (!REASONS.includes(d.reason)) fail('reason', 'choice');
    number('basic', 0.01, 1e7); number('eosDays', 21, 366); number('excludedDays', 0, 20000);
    const until = nextDay(d.end), daily = d.basic / 30;
    const serviceDays = (stamp(d.end)-stamp(d.start))/864e5+1;
    if (d.end > '9999-12-30' || base.serviceYears(d.start,until) > 80) fail('end','range');
    if (d.excludedDays > serviceDays) fail('excludedDays','excludedRange');
    const total = serviceDays/365;
    const years = (serviceDays-d.excludedDays)/365, eligible = years >= 1 - 1e-9, dismissed = d.reason === 'dismissal';
    const lines = [], notes = [];
    const add = (key, amount, facts) => lines.push({ key, amount: round(amount), ...facts });

    add('gratuity', eligible && !dismissed ? daily * d.eosDays * years : 0, { daily, rate: d.eosDays, years, eligible, dismissed });
    if (dismissed) notes.push('dismissal'); else if (!eligible) notes.push('underYear');

    if (d.leaveOn) {
      let balance;
      if (d.leaveMode === 'known') { number('leaveDays', 0, 1000); balance = d.leaveDays; }
      else {
        number('under5', 21, 366); number('after5', 28, 366); number('taken', 0, 10000);
        let from = d.start;
        if (d.leaveFrom === 'return') { if (!base.validDate(d.lastReturn) || d.lastReturn < d.start || d.lastReturn > d.end) fail('lastReturn', 'lastReturn'); from = d.lastReturn; }
        balance = base.accrual(d.start, from, until, d.under5, d.after5, 0, 'actual') - d.taken;
      }
      if (balance < 0) notes.push('negativeLeave');
      add('leave', Math.max(0, balance) * daily, { days: Math.max(0, balance), daily, balance });
    }
    if (d.salaryOn) {
      number('allowances', 0, 1e7); number('salaryDays', 0, 366);
      const gross = d.basic + d.allowances; add('salary', gross / 30 * d.salaryDays, { days: d.salaryDays, daily: gross / 30 });
    }
    const required = total >= 2 + 1e-9 ? 60 : 30;
    if (total < 0.5) notes.push('probation');
    if (d.noticeOn && !dismissed) {
      number('noticeServed', 0, 366);
      if (!['employer', 'employee'].includes(d.noticeMode)) fail('noticeMode', 'choice');
      const days = Math.max(0, required - d.noticeServed);
      add('notice', (d.noticeMode === 'employer' ? 1 : -1) * days * daily, { days, daily, required, by: d.noticeMode });
    }
    if (d.extraOn) { number('ticket', 0, 1e7); number('other', 0, 1e7); if (d.ticket) add('ticket', d.ticket, {}); if (d.other) add('other', d.other, {}); }
    if (d.deductOn) { number('deductions', 0, 1e7); if (d.deductions) add('deductions', -d.deductions, {}); }
    const net = round(lines.reduce((s, l) => s + l.amount, 0));
    if (net < 0) notes.push('negativeNet');
    if (d.excludedDays) notes.push('excluded');
    return { inputs: d, service: span(d.start, until), years, totalYears: total, eligible, required, lines, notes, net };
  }
  const api = { settle, span };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.EndOfService = api;
}(typeof globalThis !== 'undefined' ? globalThis : this));
