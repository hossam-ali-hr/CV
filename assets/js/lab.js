(() => {
'use strict';
const ar=document.documentElement.lang==='ar', t=(a,b)=>ar?a:b;
const num=(v,d=0)=>new Intl.NumberFormat('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).format(v);
const usd=t(' ر.ق',' QAR');
const units=x=>Math.round(x*100);
const formulas={
 turnover:([a,b,c])=>a+b?200*c/(a+b):null,
 absence:([a,b,c])=>units(a)>units(c)&&units(b)<=units(a)-units(c)?100*units(b)/(units(a)-units(c)):null,
 hiring:([a,b,c])=>c?(a+b)/c:null,
 offers:([a,b])=>a+b?100*a/(a+b):null,
 payroll:([a,b,c])=>a+b>=0?(Math.round(c*100)-Math.round(a*100)-Math.round(b*100))/100:null,
 raises:([a,b,c])=>c<=12?a*b*c/100:null,
 renewals:([a,b,c])=>a*b+c,
 training:([a,b,c])=>b+c?100*(units(a)-units(b)-units(c))/(units(b)+units(c)):null,
 capacity:([a,b,c])=>c?Math.ceil(a*units(b)/(60*units(c))):null
};
for(const form of document.querySelectorAll('[data-model]')){
 const fields=[...form.querySelectorAll('input')],result=form.querySelector('output');
 const update=()=>{
  const values=fields.map(f=>f.valueAsNumber);
  const v=fields.every(f=>f.validity.valid)?formulas[form.dataset.model](values):null;
  result.textContent=v===null?t('راجع القيم وحدود الحساب أدناه','Check the values and calculation limits below'):num(v,form.dataset.unit==='count'?0:2)+({money:usd,rate:'%',count:''})[form.dataset.unit];
  result.classList.toggle('invalid',v===null);
 };
 form.addEventListener('input',update);
 form.addEventListener('reset',()=>setTimeout(update,0));
 form.addEventListener('submit',e=>e.preventDefault());update();
}
const homeChart=document.querySelector('[data-snapshot]');
if(!homeChart||!window.WorkforceSample)return;
const months=t('يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر','Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ');
const data=WorkforceSample.movement(WorkforceSample.create());
{
 const chooser=homeChart.querySelector('select'),plot=homeChart.querySelector('.snap-data');
 const update=()=>{
  const key=chooser.value;
  const series=data.map(d=>d[key]);
  const max=Math.max(...series);
  const total=key==='close'?series.at(-1):series.reduce((a,b)=>a+b,0);
  const label=key==='close'?t('نهاية ديسمبر','December close'):t('إجمالي السنة','Year total');
  plot.innerHTML='<div class="snap-total"><strong>'+total+'</strong> '+label+'</div><div class="snap-bars">'+series.map((v,m)=>'<span title="'+months[m]+' · '+v+'"><small>'+v+'</small><i style="height:'+Math.round(94*v/max)+'px"></i><em>'+String(m+1).padStart(2,'0')+'</em></span>').join('')+'</div>';
 };
 chooser.addEventListener('change',update);update();
}
})();
document.querySelectorAll('[data-preset]').forEach(button=>{
 button.addEventListener('click',()=>{
  const form=button.closest('form');
  const values=button.dataset.preset.split(',');
  form.querySelectorAll('input').forEach((field,i)=>{field.value=values[i]});
  form.dispatchEvent(new Event('input'));
  button.setAttribute('aria-pressed','true');
 });
});
document.querySelectorAll('[data-model]').forEach(form=>{
 const clear=()=>form.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed','false'));
 form.addEventListener('input',clear);form.addEventListener('reset',clear);
});
