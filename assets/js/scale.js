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
const families=[
'11 Executive leadership|القيادة العليا','12 Business management|إدارة الأعمال','13 Production and operations management|إدارة الإنتاج والعمليات','14 Hospitality and retail management|إدارة الضيافة والتجزئة',
'21 Science and engineering|العلوم والهندسة','22 Health professionals|المهن الصحية','23 Education|التعليم','24 Business and administration|الأعمال والإدارة','25 ICT professionals|تقنية المعلومات والاتصالات','26 Law, culture and society|القانون والثقافة والمجتمع',
'31 Engineering technicians|فنيو الهندسة والعلوم','32 Health technicians|فنيو الصحة','33 Business support|مساعدو الأعمال والإدارة','34 Community, legal and cultural support|مساعدو القانون والمجتمع والثقافة','35 ICT technicians|فنيو الاتصالات والمعلومات',
'41 General clerks|الأعمال المكتبية','42 Customer service|خدمة العملاء','43 Accounts and stock clerks|كتبة الحسابات والمخزون','44 Other office support|دعم إداري آخر',
'51 Personal services|الخدمات الشخصية','52 Sales|المبيعات','53 Personal care|الرعاية الشخصية','54 Protection services|خدمات الحماية',
'61 Agriculture|الزراعة','62 Forestry and fisheries|الغابات والصيد','63 Subsistence agriculture|الزراعة والصيد للاستهلاك الذاتي',
'71 Construction trades|حرف البناء','72 Metal and machinery trades|المعادن والآلات','73 Handicrafts and printing|الحرف والطباعة','74 Electrical trades|الأعمال الكهربائية','75 Food, wood and garments|الأغذية والأخشاب والملابس',
'81 Plant and machine operators|تشغيل المصانع والآلات','82 Assemblers|التجميع','83 Drivers and mobile equipment|السائقون والمعدات المتحركة',
'91 Cleaners and helpers|النظافة والمساعدة','92 Agricultural labour|عمال الزراعة','93 Labour and freight|العمال والنقل','94 Food preparation|تحضير الأغذية','95 Street services|خدمات الشوارع','96 Waste and other labour|النفايات وأعمال أخرى']
const major=t(['Management','Professionals','Technicians and associates','Clerical support','Sales and services','Agriculture and fisheries','Trades','Machine operators and drivers','Elementary occupations'],['الإدارة العليا والمديرون','الاختصاصيون','الفنيون ومساعدو الاختصاصيين','الكتبة','الخدمات والمبيعات','الزراعة والصيد','الحرف','مشغلو الآلات والسائقون','المهن الأولية'])
const wages=[44688,27100,19271,19205,7288,3486,4513,4019,3427]
const aliases={'1212007':'hr manager مدير الموارد البشرية','1212008':'assistant hr manager','1212003':'recruitment manager','2424002':'hr specialist اخصائي الموارد البشرية','2423003':'recruiter recruitment talent acquisition','2432003':'pro مندوب علاقات عامة','2411004':'payroll accountant','1120003':'ceo','1120007':'cfo','3334002':'leasing agent real estate عقارات','1411001':'hotel general manager مدير الفندق','4321001':'storekeeper store keeper امين مخزن','5414001':'security guard فرد امن','8322001':'car driver','8114008':'بريكاست precast','9112002':'housekeeping'}
function normal(s){return s.toLowerCase().normalize('NFKD').replace(/[\u064b-\u065fـ]/g,'').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,x=>String(x.charCodeAt(0)-1632)).replace(/[^a-z0-9\u0621-\u064a]+/g,' ').trim()}
function score(levels){
 const points=levels.reduce((s,l,j)=>s+l*[25,25,20,15,15][j],0)
 return [points,Math.min(7,Math.floor((points-100)/50))]
}
const roles=window.qatarRoles||[]
const lookup=new Map(roles.map(r=>[r[0],r]))
const searchable=roles.map(([c,e,a])=>normal([c,e,a,aliases[c]||'',c.startsWith('1212')?'hr موارد بشرية':''].join(' ')))
const starters=['1212007','1411001','2411004','2142001','3334002','8114008','5414001','8332001']
const title=r=>r[ar?2:1]
for(const line of families){
 const [en,arabic]=line.slice(3).split('|')
 $('family').add(new Option(line.slice(0,2)+' · '+t(en,arabic),line.slice(0,2)))
}
let filtered=[],page=0
function preset([code,name]){
 const defaults=['44444','44333','33323','22222','22213','22221','32221','22221','11111']
 const custom={'1212007':'44445','1411001':'44545','2411004':'43333','2424002':'33334','2432003':'32324','3334002':'33234','2142001':'44333','8114008':'22211','5414001':'22323','9112002':'11212','8332001':'22322','1120003':'55555','4313001':'22222','4321001':'22322','1212008':'43434'}
 if(custom[code])return [...custom[code]].map(Number)
 let p=defaults[Number(code[0])-1]
 if(code.startsWith('1120'))p='55555'
 else if(/^Assistant Manager/i.test(name))p='33333'
 else if(/^(Supervisor|Foreman)/i.test(name))p='33323'
 else if(code.startsWith('83'))p='22322'
 else if(code.startsWith('54'))p='22323'
 return [...p].map(Number)
}
function show(r){

 const [code,en,arabic,ep,ap]=r,m=Number(code[0])-1
 const level=preset(r)
 const [points,grade]=score(level)
 const source='https://www.mol.gov.qa/admin/Publications/'
 const arFile=encodeURIComponent('كتاب المهن ٢٠٢٤ (القطاع الخاص).pdf')
 $('preview').innerHTML='<b dir="ltr">'+code+'</b><h3>'+escape(title(r))+'</h3><p dir="auto">'+escape(r[ar?1:2])+'</p><p><a target="_blank" rel="noopener" href="'+source+arFile+'#page='+ap+'">دليل الوزارة · '+ap+'</a> · <a target="_blank" rel="noopener" href="'+source+'Professions%20Book%202024%20(Private%20Sector).pdf#page='+ep+'">MoL · '+ep+'</a></p><hr><div>'+t('2025 group average · ','متوسط المجموعة 2025 · ')+major[m]+'</div><b class="wage">'+fmt(wages[m])+' QAR</b><p class="hint">'+t('Broad monthly wage only. No specific pay is assumed for this job.','متوسط أجر شهري للمجموعة بأكملها. لا يُعتمد كراتب لهذه الوظيفة.')+'</p><p>'+t('Draft factor levels','مستويات العوامل المقترحة')+' <bdi dir="ltr">'+level.join(' / ')+' · '+points+' pts · G'+(grade+1)+'</bdi></p><p class="hint">'+t('Illustrative starting profile based on job group or title. Review all five factors against the job description.','نموذج مبدئي حسب المجموعة أو المسمى. راجع العوامل الخمسة حسب الوصف الوظيفي.')+'</p>'
 const button=document.createElement('button')
 button.type='button';button.id='useRole';button.textContent=t('Add to evaluation','أضف للتقييم')
 button.onclick=()=>{
  if(!form.checkValidity()&&!emptyDraft()&&!(groups[active].code&&$('pay').value===''&&groups[active][2]==='')){form.reportValidity();return}
  if(!emptyDraft()&&!(groups[active].code&&$('pay').value===''&&groups[active][2]==='')){active=groups.length;groups.push([])}
  groups[active]=[title(r),1,'',0,...level]
  groups[active].code=code
  load();$('pay').focus();$('pay').scrollIntoView({block:'center'})
 }
 $('preview').append(button)
 for(const b of $('list').children)b.setAttribute('aria-pressed',String(b.dataset.code===code))
}
function browse(){
 const first=page*6
 $('list').replaceChildren();$('preview').replaceChildren()
 $('matches').textContent=filtered.length?(first+1)+' – '+Math.min(first+6,filtered.length)+' / '+fmt(filtered.length):t('No matches. Try fewer words or enter a custom job below.','لا توجد نتائج. جرّب كلمات أقل أو أدخل مسمى مخصصًا بالأسفل.')
 $('prev').disabled=!page;$('next').disabled=first+6>=filtered.length
 for(const r of filtered.slice(first,first+6)){
  const b=document.createElement('button');b.type='button';b.dataset.code=r[0]
  b.innerHTML='<span>'+escape(title(r))+'</span><small>'+r[0]+'</small>'
  b.onclick=()=>show(r)
  $('list').append(b)
 }
 if(filtered.length)show(filtered[first])
}
function search(){
 page=0
 const words=normal($('query').value).split(' ').filter(Boolean).map(x=>x.replace(/^ال(?=.{3})/,''))
 filtered=roles.filter((r,i)=>r[0].startsWith($('family').value)&&words.every(w=>w==='hr'?searchable[i].split(' ').includes('hr'):searchable[i].includes(w)))
 const rank=r=>{const n=starters.indexOf(r[0]);return n<0?100:n}
 filtered.sort((a,b)=>rank(a)-rank(b))
 browse()
}
$('query').oninput=search;$('family').onchange=search
$('prev').onclick=()=>{page--;browse()};$('next').onclick=()=>{page++;browse()}
for(const label of ['HR',t('Hotel','فندق'),t('Engineer','مهندس'),t('Driver','سائق'),t('Accountant','محاسب'),t('All','الكل')]){
 const b=document.createElement('button');b.type='button';b.textContent=label
 b.onclick=()=>{$('query').value=label===t('All','الكل')?'':label;$('family').value='';search()}
 $('quick').append(b)
}
function emptyDraft(){return groups.length===1&&!groups[0].code&&!$('job').value.trim()&&!$('pay').value}
$('clean').onclick=()=>{
 if(!confirm(t('Clear all groups and start with one empty job?','مسح كل المجموعات والبدء بوظيفة فارغة؟')))return
 groups=[['',1,'',0,3,3,3,3,3]];active=0;load();$('query').focus()
}
search()

function load(){
 $('pick').replaceChildren(...groups.map((g,i)=>new Option((i+1)+' · '+g[0],i)))
 $('pick').value=active
 $("median").value=groups[active].median||""
 keys.forEach((k,i)=>$(k).value=groups[active][i])
 render()
}
const table=(headers,rows)=>'<div class="scroll" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr class="'+(i===active?'selected':'')+'">'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
function render(){
 $('rate').disabled=$('rule').value!=='rate'
 const role=lookup.get(groups[active].code)
 $('ref').textContent=role?t('Mapped occupation · ','المهنة المرتبطة · ')+role[0]+' · '+title(role):t('Custom group','مجموعة مخصصة')
 const bad=!!form.querySelector(':invalid')
 $('error').hidden=!bad
 for(const k of ['add','pick','csv','print']) $(k).disabled=bad
 $('remove').disabled=groups.length===1
 for(const id of ['stats','bands','report','result']) $(id).replaceChildren()
 if(bad)return
 const code=groups[active].code
 groups[active]=keys.map(k=>k==='job'?$(k).value.trim():Number($(k).value))
 groups[active].code=code
 groups[active].median=$('median').value
 $('pick').options[active].text=(active+1)+' · '+groups[active][0]
 const bands=Array.from({length:8},(_,i)=>{
  const mid=cents(value('base')*(1+value('growth')/100)**i)
  const offset=Math.round(value('width')*10)
  return [Math.round(mid*(1000-offset)/1000),mid,Math.round(mid*(1000+offset)/1000)]
 })
 let count=0,total=0,extra=0,under=0
 const headers=t(['Group','Staff','Points','Grade','Basic','Fixed','Position','New basic','Monthly Δ','Annual Δ'],['المجموعة','العدد','النقاط','الدرجة','الأساسي','البدلات','الوضع','الأساسي الجديد','فرق شهري','فرق سنوي'])
 headers.splice(1,0,t('Code','الرمز'))
 const gradeNames=t(['Grade','Points','Min','Mid','Max'],['الدرجة','النقاط','الأدنى','المنتصف','الأعلى'])
 const factors=keys.slice(4).map(k=>$(k).parentElement.firstChild.textContent)
 exportRows=[[...headers,...factors,...gradeNames.slice(2),t('Rule','القاعدة'),t('Raise %','الزيادة ٪'),t('External median','وسيط خارجي'),t('Basic / median %','الأساسي إلى الوسيط ٪')]]
 let chosen
 const rows=groups.map(([job,n,basic,allow,...levels],i)=>{
  const [points,g]=score(levels)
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
  const median=Number(groups[i].median)
  const ratio=median?Number((100*basic/median).toFixed(2)):''
  if(i===active&&median)$('result').innerHTML+='<div class="row"><span>'+t('Basic / external median','الأساسي إلى الوسيط الخارجي')+'</span><b>'+fmt(ratio)+'%</b></div>'
  const row=[job,groups[i].code||'—',n,points,'G'+(g+1),basic,allow,status,proposed/100,change/100,12*change/100]
  exportRows.push([...row,...levels,lo/100,mid/100,hi/100,$('rule').selectedOptions[0].text,rule==='rate'?value('rate'):'',median||'',ratio])
  return row.map(v=>typeof v==='number'?fmt(v):escape(v))
 })
 $('stats').innerHTML=[[t('Employees','الموظفون'),fmt(count)],[t('Current monthly','الإجمالي الشهري الحالي'),money(total)],[t('Proposed monthly','الإجمالي الشهري المقترح'),money(total+extra)],[t('Annual increase','الزيادة السنوية'),money(extra*12)]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
 const top=bands[7][2]
 $('bands').innerHTML='<div class="band head">'+gradeNames.map(v=>'<b>'+v+'</b>').join('')+'<span></span></div>'+bands.map(([lo,mid,hi],i)=>'<div class="band '+(chosen===i?'selected':'')+'"><b>G'+(i+1)+'</b><span dir="ltr">'+(100+i*50)+'–'+(i===7?500:149+i*50)+'</span><span>'+money(lo)+'</span><b>'+money(mid)+'</b><span>'+money(hi)+'</span><div class="rail"><i style="left:'+100*lo/top+'%;width:'+100*(hi-lo)/top+'%"></i></div></div>').join('')
 $('report').innerHTML=table(headers,rows)+'<p>'+t('Monthly increase','الزيادة الشهرية')+' <b>'+money(extra)+'</b> · '+t('Employees still below minimum','موظفون دون الحد الأدنى بعد التعديل')+' <b>'+under+'</b></p>'
}
form.addEventListener('submit',e=>e.preventDefault())
form.addEventListener('input',e=>{if(e.target.id==='job')delete groups[active].code
 if(e.target.id!=='pick')render()})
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
window.compFeed=()=>{
 if(!form.checkValidity())throw Error('policy')
 return {kind:'scale',rows:groups.map(([job,n,basic,allow,...levels],i)=>({
  id:'S'+(i+1),co:t('Salary model','نموذج الرواتب'),dept:t('All groups','كل المجموعات'),job,n,basic,allow,g:score(levels)[1]+1
 })),settings:[value('base'),value('growth'),value('width'),$('rule').value==='rate'?value('rate'):0,12,12,0,10,{min:1,mid:2,rate:0}[$('rule').value],Number($('rule').value==='rate')]}
}
load()
})()
