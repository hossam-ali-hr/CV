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
if(!dash&&!document.querySelector("[data-snapshot]"))return;
const depts=t(['التشغيل','الصيانة','الإدارة','المبيعات'],['Operations','Maintenance','Administration','Sales']);
const months=t('يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر','Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ');
const data=[132,86,38,54].map((start,i)=>months.map((label,m)=>{
 const joins=(m*5+i*3+1)%7+1, exits=(m*3+i+1)%5+(m===7&&i===1?6:0);
 const open=start;start+=joins-exits;
 return {open,joins,exits,close:start};
}));
const homeChart=document.querySelector('[data-snapshot]');
if(homeChart){
 const chooser=homeChart.querySelector('select'),plot=homeChart.querySelector('.snap-data');
 const update=()=>{
  const key=chooser.value;
  const series=months.map((month,m)=>data.reduce((n,d)=>n+d[m][key],0));
  const max=Math.max(...series);
  const total=key==='close'?series.at(-1):series.reduce((a,b)=>a+b,0);
  const label=key==='close'?t('نهاية ديسمبر','December close'):t('إجمالي السنة','Year total');
  plot.innerHTML='<div class="snap-total"><strong>'+total+'</strong> '+label+'</div><div class="snap-bars">'+series.map((v,m)=>'<span title="'+months[m]+' · '+v+'"><small>'+v+'</small><i style="height:'+Math.round(94*v/max)+'px"></i><em>'+String(m+1).padStart(2,'0')+'</em></span>').join('')+'</div>';
  homeChart.closest('.spot').querySelector('a').href='/CV/'+(ar?'ar':'en')+'/projects/workforce-lab.html?metric='+key;
 };
 chooser.addEventListener('change',update);update();
}
if(!dash)return;
const [team,period,metric]=dash.querySelectorAll('select');
const out=dash.querySelector('[data-results]');
const params=new URLSearchParams(location.search);
for(const [field,id] of [[team,'team'],[period,'period'],[metric,'metric']]){
 const requested=params.get(id);
 if([...field.options].some(o=>o.value===requested))field.value=requested;
}
const links=document.querySelector('.site-header .language-link');
const originalLink=links?.href.split('?')[0];
const insights=document.createElement('section');
insights.className='comparison';
out.after(insights);
function compare(lo,hi,rows){
 const prev=lo>=3?rows.slice(lo-3,lo):null;
 const delta=(a,b)=>'<bdi>'+(a-b>0?'+':'')+(a-b)+'</bdi>';
 const track=prev?'<p>'+t('مقارنة بالربع السابق','Change from prior quarter')+' · '+t('التعيينات','Hires')+' '+delta(rows.slice(lo,hi+1).reduce((s,v)=>s+v.joins,0),prev.reduce((s,v)=>s+v.joins,0))+' · '+t('المغادرات','Exits')+' '+delta(rows.slice(lo,hi+1).reduce((s,v)=>s+v.exits,0),prev.reduce((s,v)=>s+v.exits,0))+' · '+t('عدد نهاية الربع','Closing staff')+' '+delta(rows[hi].close,prev[2].close)+'</p>':'';
 const cols=data.map((dept,i)=>{
  const r=dept.slice(lo,hi+1),exits=r.reduce((s,v)=>s+v.exits,0);
  return {i,staff:r.at(-1).close,rate:200*exits/(r[0].open+r.at(-1).close),exits};
 });
 const max=Math.max(...cols.map(c=>c.rate),1);
 insights.innerHTML=track+'<h2>'+t('مقارنة دوران الموظفين بين الأقسام','Turnover by department')+'</h2><p>'+t('اختر قسمًا لعرض حركته في الرسم أعلاه. اختره مرة أخرى لعرض الكل.','Select a team to inspect its trend above. Select it again to see all teams.')+'</p>'+
 cols.sort((a,b)=>b.rate-a.rate).map(c=>'<button type="button" data-dept="'+c.i+'" aria-pressed="'+(c.i===+team.value)+'"><span>'+depts[c.i]+'</span><span class="track"><i style="width:'+100*c.rate/max+'%"></i></span><bdi>'+num(c.rate,2)+'%</bdi><small>'+t('المغادرات','Exits')+' '+c.exits+'</small></button>').join('');
}
insights.addEventListener('click',e=>{
 const b=e.target.closest('[data-dept]');if(!b)return;
 team.value=team.value===b.dataset.dept?'-1':b.dataset.dept;
 team.dispatchEvent(new Event('change',{bubbles:true}));
 team.focus({preventScroll:true});dash.scrollIntoView({block:'start'});
});
let csv;
function render(){
 const start=+period.value,end=start<0?11:start+2;
 const allRows=months.map((month,m)=>{
  const row={open:0,joins:0,exits:0,close:0};
  data.forEach((dept,i)=>{if(+team.value===-1||i===+team.value)for(const key in row)row[key]+=dept[m][key]});
  return {month,...row};
 });
 const rows=allRows.slice(Math.max(0,start),end+1);
 compare(Math.max(0,start),end,allRows);
 const query=new URLSearchParams({team:team.value,period:period.value,metric:metric.value});
 if(links)links.href=originalLink+'?'+query;
 if(location.protocol.startsWith('http'))history.replaceState(null,'',location.pathname+'?'+query+location.hash);
 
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
dash.querySelector('.tray button').onclick=()=>{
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
