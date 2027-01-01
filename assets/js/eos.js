/* End-of-service page. Results update as you type; nothing is stored or sent. */
(function () {
  'use strict';
  const form = document.getElementById('eos-form'); if (!form || !window.EndOfService) return;
  const ar = document.documentElement.lang === 'ar', t = (en, a) => ar ? a : en, el = id => document.getElementById(id);
  const nf = (n, max = 2, min = 0) => (n < 0 ? '\u200e' : '') + new Intl.NumberFormat('en-US', { maximumFractionDigits: max, minimumFractionDigits: min }).format(n);
  const money = n => t('QAR ' + nf(n, 2, 2), nf(n, 2, 2) + ' ر.ق');
  const node = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
  const date = s => s.split('-').reverse().join('/');
  const longDate = s => new Intl.DateTimeFormat(ar ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(s + 'T00:00:00Z'));
  const plural = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : nf(n) + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? few : many);
  const spanText = s => {
    const p = [];
    if (s.years) p.push(t(s.years + (s.years === 1 ? ' year' : ' years'), plural(s.years, 'سنة', 'سنتان', 'سنوات', 'سنة')));
    if (s.months) p.push(t(s.months + (s.months === 1 ? ' month' : ' months'), plural(s.months, 'شهر', 'شهران', 'أشهر', 'شهرًا')));
    if (s.days) p.push(t(s.days + (s.days === 1 ? ' day' : ' days'), plural(s.days, 'يوم', 'يومان', 'أيام', 'يومًا')));
    return p.join(t(', ', ' و')) || t('0 days', 'صفر يوم');
  };
  const dayText = n => t(nf(n) + (n === 1 ? ' day' : ' days'), nf(n) + ' يوم');
  const names = {
    gratuity: t('End-of-service gratuity', 'مكافأة نهاية الخدمة'), leave: t('Unused annual leave', 'رصيد الإجازة السنوية'), salary: t('Unpaid salary', 'راتب لم يُصرف'),
    notice: t('Notice compensation', 'بدل الإخطار'), ticket: t('Travel ticket', 'تذكرة السفر'), other: t('Other dues', 'مستحقات أخرى'), deductions: t('Loans and deductions', 'سلف وخصومات')
  };
  const how = l => {
    if (l.key === 'gratuity') return l.dismissed ? t('Not due for an Article 61 dismissal', 'لا تستحق في الفصل بموجب المادة 61') : !l.eligible ? t('Needs one full year of service', 'تتطلب سنة خدمة كاملة') : `${nf(l.daily)} × ${nf(l.rate)} ${t('days', 'يومًا')} × ${nf(l.years, 3)} ${t('years', 'سنة')}`;
    if (l.key === 'notice') return `${l.by === 'employer' ? t('Owed by the employer', 'مستحق على الشركة') : t('Owed by the employee', 'مستحق على الموظف')}: ${dayText(l.days)} × ${nf(l.daily)}`;
    if (l.daily) return `${dayText(l.days)} × ${nf(l.daily)}`;
    return t('As entered', 'كما أدخلته');
  };
  const notes = {
    underYear: t('No gratuity is due before one full year of service.', 'لا تستحق المكافأة قبل إتمام سنة خدمة كاملة.'),
    dismissal: t('Article 61 applies only to listed offences with evidence and procedure. Get a legal review before withholding gratuity or notice.', 'المادة 61 محصورة في مخالفات محددة بأدلة وإجراءات. راجع الجهة القانونية قبل حرمان الموظف من المكافأة أو الإخطار.'),
    negativeLeave: t('More leave was taken than earned. This is not deducted here: check whether the contract and law allow it.', 'الإجازات المستخدمة أكثر من المكتسبة. لم يُخصم الفرق هنا، فراجع ما يسمح به العقد والقانون.'),
    probation: t('Under six months of service, probation notice rules may apply instead (Article 39).', 'إذا كانت الخدمة أقل من ستة أشهر فقد تنطبق قواعد إخطار فترة التجربة (المادة 39).'),
    negativeNet: t('Deductions are higher than the dues. Check the legal limits on deductions before recovering the difference.', 'الخصومات أكبر من المستحقات. راجع الحدود القانونية للخصم قبل المطالبة بالفرق.'),
    excluded: t('Unpaid leave was removed from service at your request. Confirm this is allowed by the contract.', 'استُبعدت الإجازة بدون أجر من مدة الخدمة حسب اختيارك. تأكد من أن العقد يسمح بذلك.')
  };
  const errors = {
    excludedRange:t('Excluded days exceed the service period.','أيام الاستبعاد تتجاوز مدة الخدمة.'),
    date: t('Enter a complete, valid date.', 'أدخل تاريخًا صحيحًا وكاملًا.'), order: t('The last working day is before the hire date.', 'آخر يوم عمل قبل تاريخ التعيين.'), range: t('Service is longer than 80 years. Check the dates.', 'مدة الخدمة أكثر من 80 سنة. راجع التاريخين.'),
    number: t('Enter a number in the allowed range.', 'أدخل رقمًا ضمن الحد المسموح.'), lastReturn: t('Enter a return date between the hire date and the last day.', 'أدخل تاريخ عودة بين التعيين وآخر يوم.'), choice: t('Choose an option.', 'اختر قيمة.')
  };
  const required = ['start', 'end', 'basic'], touched = new Set();
  let last = null;
  const read = () => { const d = {}; for (const i of form.elements) if (i.name) { if (i.type === 'radio') { if (i.checked) d[i.name] = i.value; } else d[i.name] = i.type === 'checkbox' ? i.checked : i.value; } const [a, b] = el('policy').value.split('-'); d.under5 = a; d.after5 = b; return d; };
  function sync() {
    for (const box of form.querySelectorAll('[data-opens]')) { const p = el(box.dataset.opens); p.hidden = !box.checked; box.setAttribute('aria-expanded', box.checked); }
    const calc = el('leaveMode-calc').checked; el('leave-known').hidden = calc; el('leave-calc').hidden = !calc; el('lastReturn-field').hidden = el('leaveFrom').value !== 'return';
    const dis = form.querySelector('[name=reason]:checked').value === 'dismissal'; el('noticeOn').closest('.eos-extra').hidden = dis;
  }
  function clearErrors() { for (const e of form.querySelectorAll('.eos-error')) e.remove(); for (const i of form.querySelectorAll('[aria-invalid]')) { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-errormessage'); } }
  function waiting(text) { last = null; el('eos-total').textContent = t('QAR —', '— ر.ق'); el('eos-service').textContent = text; el('eos-lines').replaceChildren(); el('eos-notes').replaceChildren(); el('eos-actions').hidden = true; el('eos-due').hidden = true; el('eos-bar-total').textContent = t('QAR —', '— ر.ق'); }
  function update() {
    sync(); clearErrors(); const d = read();
    if (required.some(k => !d[k])) { waiting(t('Enter the two dates and the basic salary to see the result.', 'أدخل التاريخين والراتب الأساسي لتظهر النتيجة.')); if (![...required].some(k => d[k] && touched.has(k))) return; }
    let r;
    try { r = window.EndOfService.settle(d); } catch (e) {
      if (!e.field) throw e;
      if (required.includes(e.field) && !d[e.field] && !touched.has(e.field)) return;
      const f = el(e.field); waiting(t('Complete the marked field to see the result.', 'أكمل الخانة المحددة لتظهر النتيجة.'));
      if (f) { const m = node('p', errors[e.code] || errors.number, 'eos-error'); m.id = e.field + '-error'; f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-errormessage', m.id); f.closest('.eos-field').append(m); }
      return;
    }
    last = r; const service = t('Service: ', 'مدة الخدمة: ') + spanText(r.service);
    el('eos-total').textContent = money(r.net); el('eos-bar-total').textContent = money(r.net); el('eos-service').textContent = service + t('. From ', '. من ') + longDate(d.start) + t(' to ', ' إلى ') + longDate(d.end) + '.';
    el('eos-lines').replaceChildren(...r.lines.map(l => { const li = node('li'), a = node('div'); a.append(node('strong', names[l.key]), node('span', how(l))); li.append(a, node('b', money(l.amount), l.amount < 0 ? 'minus' : '')); return li; }));
    el('eos-notes').replaceChildren(...r.notes.map(n => node('p', notes[n])));
    el('eos-due').hidden = false; el('eos-actions').hidden = false;
    el('notice-hint').textContent = t(`Required notice for this service: ${r.required} days.`, `الإخطار المطلوب لهذه المدة: ${r.required} يومًا.`);
    const leave = r.lines.find(l => l.key === 'leave'); el('leave-result').textContent = leave && r.inputs.leaveMode === 'calc' ? t(`Calculated balance: ${nf(leave.balance)} days`, `الرصيد المحسوب: ${nf(leave.balance)} يوم`) : '';
  }
  function lines() {
    const r = last, d = r.inputs, reason = form.querySelector('[name=reason]:checked').closest('label').textContent.trim();
    return { title: t('End-of-service settlement estimate', 'تقدير تسوية نهاية الخدمة'), meta: [[t('Hire date', 'تاريخ التعيين'), date(d.start)], [t('Last working day', 'آخر يوم عمل'), date(d.end)], [t('Service', 'مدة الخدمة'), spanText(r.service)], [t('Reason', 'سبب الانتهاء'), reason], [t('Last basic salary', 'آخر راتب أساسي'), money(d.basic)]], rows: r.lines.map(l => [names[l.key], how(l), money(l.amount)]), notes: r.notes.map(n => notes[n]), end: t('Estimate only. Check the contract, law and earlier payments before paying.', 'تقدير استرشادي. راجع العقد والقانون والمدفوعات السابقة قبل الصرف.') };
  }
  function preparePrint() {
    const root = el('eos-print'); if (!last) return; const x = lines(), dl = node('dl'), table = node('table'), body = node('tbody'), foot = node('tr', undefined, 'total');
    for (const [k, v] of x.meta) { const w = node('div'); w.append(node('dt', k), node('dd', v)); dl.append(w); }
    for (const r of x.rows) { const tr = node('tr'); r.forEach((c, i) => tr.append(node(i ? 'td' : 'th', c))); body.append(tr); }
    foot.append(node('th', t('Net settlement', 'صافي التسوية')), node('td', ''), node('td', money(last.net))); body.append(foot); table.append(body);
    root.replaceChildren(node('p', t('Hossam Ali · HR tools · Qatar', 'حسام علي · أدوات الموارد البشرية · قطر'), 'brand-line'), node('h1', x.title), dl, table, ...x.notes.map(n => node('p', n)), node('p', x.end), node('p', t('Employee signature: ____________________    HR: ____________________', 'توقيع الموظف: ____________________    الموارد البشرية: ____________________'), 'sign'));
  }
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('input', update);
  // Switching notice on starts from "fully served", so nothing is added until the days are changed.
  function startNotice() {
    if (!el('noticeOn').checked) return;
    if (!touched.has('noticeMode')) el(form.querySelector('[name=reason]:checked').value === 'resignation' ? 'noticeMode-employee' : 'noticeMode-employer').checked = true;
    if (!touched.has('noticeServed') && last) el('noticeServed').value = last.required;
  }
  form.addEventListener('change', e => { if (e.target.name) touched.add(e.target.name); if (['noticeOn', 'reason', 'start', 'end'].includes(e.target.name)) { update(); startNotice(); } update(); });
  el('eos-example').addEventListener('click', () => { el('start').value = '2020-03-15'; el('end').value = '2026-12-31'; el('basic').value = '5000'; update(); el('eos-result').scrollIntoView({ block: 'nearest' }); });
  el('eos-reset').addEventListener('click', () => { form.reset(); touched.clear(); update(); el('start').focus(); });
  el('eos-copy').addEventListener('click', () => {
    if (!last) return; const x = lines(), b = el('eos-copy'), label = t('Copy result', 'نسخ النتيجة');
    const text = [x.title, ...x.meta.map(m => m.join(': ')), '', ...x.rows.map(r => `${r[0]}: ${r[2]} (${r[1]})`), t('Net settlement', 'صافي التسوية') + ': ' + money(last.net), '', ...x.notes, x.end].join('\n');
    const done = ok => { b.textContent = ok ? t('Copied', 'تم النسخ') : t('Copy failed', 'تعذر النسخ'); setTimeout(() => { b.textContent = label; }, 1800); };
    navigator.clipboard ? navigator.clipboard.writeText(text).then(() => done(true), () => done(false)) : done(false);
  });
  el('eos-printer').addEventListener('click', () => { preparePrint(); window.print(); });
  window.addEventListener('beforeprint', preparePrint);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { el('eos-bar').classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top > 0); }).observe(el('eos-result'));
  update();
}());
