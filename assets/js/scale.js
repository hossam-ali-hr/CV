(()=>{
const ar=document.documentElement.lang==='ar', t=(e,a)=>ar?a:e
const $=id=>document.getElementById(id), form=document.querySelector('.scale form')
const value=id=>$(id).valueAsNumber, fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})
const cents=x=>Math.round((x+Number.EPSILON*x)*100), money=x=>fmt(x/100)
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const keys=['job','n','pay','allow','f0','f1','f2','f3','f4']
const samples=()=>[
 [t('HR coordinator','منسق موارد بشرية'),4,4800,1200,3,3,2,2,3],
 [t('Payroll supervisor','مشرف رواتب'),2,8200,1800,4,3,3,3,3],
 [t('Operations manager','مدير عمليات'),1,19000,3500,4,4,4,4,4]]
let groups=samples(),active=0,exportRows=[]
function load(){
 $('pick').replaceChildren(...groups.map((g,i)=>new Option((i+1)+' · '+g[0],i)))
 $('pick').value=active
 keys.forEach((k,i)=>$(k).value=groups[active][i])
 render()
}
const table=(headers,rows)=>'<div class="scroll" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(i===active?'selected':'')+'">'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
function render(){
 $('rate').disabled=$('rule').value!=='rate'
 const bad=!!form.querySelector(':invalid')
 $('error').hidden=!bad
 for(const k of ['add','pick','csv','print']) $(k).disabled=bad
 $('remove').disabled=groups.length===1
 for(const id of ['stats','bands','report','result']) $(id).replaceChildren()
 if(bad)return
 groups[active]=keys.map(k=>k==='job'?$(k).value.trim():Number($(k).value))
 $('pick').options[active].text=(active+1)+' · '+groups[active][0]
 const bands=Array.from({length:8},(_,i)=>{
  const mid=cents(value('base')*(1+value('growth')/100)**i)
  const offset=Math.round(value('width')*10)
  return [Math.round(mid*(1000-offset)/1000),mid,Math.round(mid*(1000+offset)/1000)]
 })
 let count=0,total=0,extra=0,under=0
 const headers=t(['Group','Staff','Points','Grade','Basic','Fixed','Position','New basic','Monthly Δ','Annual Δ'],['المجموعة','العدد','النقاط','الدرجة','الأساسي','البدلات','الوضع','الأساسي الجديد','فرق شهري','فرق سنوي'])
 const gradeNames=t(['Grade','Points','Min','Mid','Max'],['الدرجة','النقاط','الأدنى','المنتصف','الأعلى'])
 const factors=keys.slice(4).map(k=>$(k).parentElement.firstChild.textContent)
 exportRows=[[...headers,...factors,...gradeNames.slice(2),t('Rule','القاعدة'),t('Raise %','الزيادة ٪')]]
 let chosen
 const rows=groups.map(([job,n,basic,allow,...levels],i)=>{
  const points=levels.reduce((s,l,j)=>s+l*[25,25,20,15,15][j],0)
  const g=Math.min(7,Math.floor((points-100)/50))
  const [lo,mid,hi]=bands[g], pay=cents(basic)
  const rule=$('rule').value
  const target=rule==='min'?lo:rule==='mid'?mid:Math.min(hi,Math.round(pay*(1000+Math.round(value('rate')*10))/1000))
  const proposed=Math.max(pay,target), change=n*(proposed-pay)
  count+=n; total+=n*(pay+cents(allow));extra+=change
  if(proposed<lo)under+=n
  const status=pay<lo?t('Below','دون النطاق'):pay>hi?t('Above','فوق النطاق'):t('Within','داخل النطاق')
  if(i===active){
   chosen=g
   const position=Math.max(0,Math.min(100,100*(pay-lo)/(hi-lo)))
   $('result').innerHTML='<span>'+t('Job grade','الدرجة الوظيفية')+'</span><strong>G'+(g+1)+'</strong><p>'+points+' / 500 · '+status+'</p><div class="meter"><i style="left:'+position+'%"></i></div><div class="ends"><span>'+money(lo)+'</span><span>'+money(hi)+'</span></div>'+
    [[t('Midpoint','المنتصف'),money(mid)],[t('Compa-ratio','نسبة المقارنة'),fmt(100*pay/mid)+'%'],[t('New basic','الأساسي المقترح'),money(proposed)],[t('Increase per person','الزيادة للفرد'),money(proposed-pay)]].map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('')
  }
  const row=[job,n,points,'G'+(g+1),basic,allow,status,proposed/100,change/100,12*change/100]
  exportRows.push([...row,...levels,lo/100,mid/100,hi/100,$('rule').selectedOptions[0].text,rule==='rate'?value('rate'):''])
  return row.map(v=>typeof v==='number'?fmt(v):escape(v))
 })
 $('stats').innerHTML=[[t('Employees','الموظفون'),fmt(count)],[t('Current monthly','الإجمالي الشهري الحالي'),money(total)],[t('Proposed monthly','الإجمالي الشهري المقترح'),money(total+extra)],[t('Annual increase','الزيادة السنوية'),money(extra*12)]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
 const top=bands[7][2]
 $('bands').innerHTML='<div class="band head">'+gradeNames.map(v=>'<b>'+v+'</b>').join('')+'<span></span></div>'+bands.map(([lo,mid,hi],i)=>'<div class="band '+(chosen===i?'selected':'')+'"><b>G'+(i+1)+'</b><span dir="ltr">'+(100+i*50)+'–'+(i===7?500:149+i*50)+'</span><span>'+money(lo)+'</span><b>'+money(mid)+'</b><span>'+money(hi)+'</span><div class="rail"><i style="left:'+100*lo/top+'%;width:'+100*(hi-lo)/top+'%"></i></div></div>').join('')
 $('report').innerHTML=table(headers,rows)+'<p>'+t('Monthly increase','الزيادة الشهرية')+' <b>'+money(extra)+'</b> · '+t('Employees still below minimum','موظفون دون الحد الأدنى بعد التعديل')+' <b>'+under+'</b></p>'
}
form.addEventListener('submit',e=>e.preventDefault())
form.addEventListener('input',e=>{if(e.target.id!=='pick')render()})
$('pick').onchange=()=>{active=Number($('pick').value);load()}
$('add').onclick=()=>{active=groups.length;groups.push([t('New group','مجموعة جديدة'),1,5000,0,3,3,3,3,3]);load();$('job').select()}
$('remove').onclick=()=>{if(confirm(t('Remove this group?','حذف هذه المجموعة؟'))){groups.splice(active,1);active=0;load()}}
$('reset').onclick=()=>{if(confirm(t('Discard edits and restore examples?','تجاهل التعديلات واستعادة الأمثلة؟'))){HTMLFormElement.prototype.reset.call(form);groups=samples();active=0;load()}}
$('print').onclick=()=>window.print()
$('csv').onclick=()=>{
 const csv=exportRows.map(r=>r.map(v=>{
  let s=String(v)
  if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s
  return '"'+s.replaceAll('"','""')+'"'
 }).join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}))
 a.download='salary-review-QAR.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
load()
})()
