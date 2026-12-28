(() => {
'use strict';
const ar=document.documentElement.lang==='ar', t=(a,b)=>ar?a:b;
const num=(v,d=0)=>new Intl.NumberFormat('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).format(v);
const usd=t(' ر.ق',' QAR');
const formulas={
 turnover:([a,b,c])=>a+b?200*c/(a+b):null,
 absence:([a,b,c])=>a>c&&b<=a-c?100*b/(a-c):null,
 hiring:([a,b,c])=>c?(a+b)/c:null,
 offers:([a,b])=>a+b?100*a/(a+b):null,
 payroll:([a,b,c])=>a+b>=0?(Math.round(c*100)-Math.round(a*100)-Math.round(b*100))/100:null,
 raises:([a,b,c])=>c<=12?a*b*c/100:null,
 renewals:([a,b,c])=>a*b+c,
 training:([a,b,c])=>b+c?100*(a-b-c)/(b+c):null,
 capacity:([a,b,c])=>c?Math.ceil(a*b/(60*c)):null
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
const dash=document.querySelector('#workforce');
if(!dash)return;
const depts=t(['التشغيل','الصيانة','الإدارة','المبيعات'],['Operations','Maintenance','Administration','Sales']);
const months=t('يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر','Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ');
const data=[132,86,38,54].map((start,i)=>months.map((label,m)=>{
 const joins=(m*5+i*3+1)%7+1, exits=(m*3+i+1)%5+(m===7&&i===1?6:0);
 const open=start;start+=joins-exits;
 return {open,joins,exits,close:start};
}));
const [team,period,metric]=dash.querySelectorAll('select');
const out=dash.querySelector('[data-results]');
let csv;
function render(){
 const start=+period.value,end=start<0?11:start+2;
 const rows=months.map((month,m)=>{
  const row={open:0,joins:0,exits:0,close:0};
  data.forEach((dept,i)=>{if(+team.value===-1||i===+team.value)for(const key in row)row[key]+=dept[m][key]});
  return {month,...row};
 }).slice(Math.max(0,start),end+1);
 const first=rows[0].open,last=rows.at(-1).close;
 const sum=key=>rows.reduce((a,b)=>a+b[key],0);
 const labels=t(['أول الفترة','التعيينات','المغادرات','آخر الفترة','دوران الموظفين'],['Opening staff','Hires','Exits','Closing staff','Turnover']);
 const values=[first,sum('joins'),sum('exits'),last,num(200*sum('exits')/(first+last),2)+'%'];
 const key=metric.value,max=Math.max(1,...rows.map(r=>r[key]));
 const peak=rows.filter(r=>r[key]===max).map(r=>r.month).join(' / ');
 const heads=[t('الشهر','Month'),...labels.slice(0,4)];
 const records=rows.map(r=>[r.month,r.open,r.joins,r.exits,r.close]);
 csv=[['Team','Month','Opening','Hires','Exits','Closing'],...records.map(r=>[team.selectedOptions[0].textContent,...r])].map(r=>r.join(',')).join('\r\n');
 out.innerHTML='<div class="metrics">'+labels.map((l,i)=>'<div>'+l+'<strong dir="ltr">'+values[i]+'</strong></div>').join('')+'</div>'+
 '<div class="plot"><h2>'+metric.selectedOptions[0].textContent+'</h2><div class="bars">'+rows.map(r=>'<div><b>'+r[key]+'</b><i style="height:'+Math.round(145*r[key]/max)+'px" class="'+(r[key]===max?'peak':'')+'"></i><small>'+r.month+'</small></div>').join('')+'</div><p>'+t('أعلى قيمة في الفترة','Period high')+' · '+peak+' ('+max+') &nbsp; '+t('صافي التغير في العدد','Net headcount change')+' <bdi>'+(last>first?'+':'')+(last-first)+'</bdi></p></div>'+
 '<details><summary>'+t('جدول الأرقام الشهرية','Monthly figures')+'</summary><div style="overflow:auto"><table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+records.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>';
}
dash.addEventListener('change',render);
dash.querySelector('button').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));a.download='Workforce-sample-2026.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};render();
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
