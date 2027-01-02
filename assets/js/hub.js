(()=>{
'use strict'
const core=window.hubCore,{trim,numeric,round,id,isActive,duplicates,clock,day}=core
const $=id=>document.getElementById(id),ar=document.documentElement.lang==='ar',lang=ar?'ar':'en',t=(a,b)=>ar?a:b
const tr=s=>s.split('|')[ar?0:1]||s.split('|')[0],esc=s=>String(s??'').replace(/[<>"'&]/g,x=>'&#'+x.charCodeAt(0)+';')
const fmt=x=>Number.isFinite(x)?x.toLocaleString('en-US',{maximumFractionDigits:2}):'—',sum=a=>a.reduce((s,x)=>s+x,0)
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
const basic='Basic QAR',gross='Gross QAR'
const schema={Employees:['Employee ID','Name','Company','Department','Job title','Manager ID',basic,gross,'Status','Join date'],Punches:['Employee ID','Date','In','Out'],'Payroll Run':['Employee ID',...core.PAY,'Paid QAR']}
const headings={'Name':'الاسم|Name','Company':'الشركة|Company','Department':'القسم|Department','Job title':'المسمى الوظيفي|Job title','Basic QAR':'الأساسي|Basic','Allowances QAR':'البدلات|Allowances','Overtime QAR':'الإضافي|Overtime','Absence cut QAR':'خصم الغياب|Absence cut','Leave cut QAR':'خصم الإجازة|Leave cut','Other adjustments QAR':'تسويات أخرى|Other adjustments','Net pay QAR':'الصافي|Net pay'}
const make=(k,rows)=>rows.map((r,n)=>({row:n+2,...Object.fromEntries(schema[k].map((h,i)=>[h,r[i]]))}))
// The example holds deliberate faults so that every check has something to show.
function example(){
 const A=t('مجموعة الآفاق','Horizon Group'),B=t('آفاق للخدمات','Horizon Services')
 const [X,H,F,O,S]=t(['الإدارة','الموارد البشرية','المالية','العمليات','المبيعات'],['Management','Human Resources','Finance','Operations','Sales'])
 const names=t('ريم سالم|سارة علي|كريم سامي|مي عمر|باسم عزت|طارق حسن|أنس رضا|وليد زكي|سلمى رشاد|هدى لطفي|راشد ماهر|فرح أيمن|نادر صبري','Reem Salem|Sara Ali|Karim Samy|Mai Omar|Bassem Ezzat|Tarek Hassan|Anas Reda|Walid Zaki|Salma Rashad|Hoda Lotfy|Rashid Maher|Farah Ayman|Nader Sabry').split('|')
 const jobs=t('الرئيسة التنفيذية|مديرة الموارد البشرية|أخصائي رواتب|مديرة المالية|محاسب|مدير العمليات|مشرف صيانة|فني تكييف|منسقة خدمات|مديرة المبيعات|مندوب مبيعات|مندوبة مبيعات|سائق','Chief Executive Officer|HR Manager|Payroll Specialist|Finance Manager|Accountant|Operations Manager|Maintenance Supervisor|HVAC Technician|Services Coordinator|Sales Manager|Sales Executive|Sales Executive|Driver').split('|')
 const raw=[['',A,X,20000,28000,'2018-03-04'],['E01',A,H,12000,17000,'2019-06-16'],['E02',A,H,6000,8800,'2022-01-09'],['E01',A,F,12500,17500,'2018-09-02'],['E04',A,F,6500,9300,'2021-05-23'],['E01',B,O,11500,16000,'2019-02-10'],['E06',B,O,5500,7900,'2020-11-01'],['E07',B,O,2600,3500,'2023-04-16'],['E06',B,'',3200,4500,'2024-02-11'],['E01',A,S,10500,15000,'2020-08-09'],['E10',A,S,4000,6500,'2023-10-01'],['E99',A,S,4000,6500,'2025-03-02'],['E06',B,O,1800,2500,'2021-07-04']]
 const Employees=make('Employees',raw.map((r,i)=>['E'+String(i+1).padStart(2,'0'),names[i],r[1],r[2],jobs[i],r[0],r[3],r[4],i===12?'Left':'Active',r[5]]))
 const pay=Employees.filter(r=>id(r)!=='E12').map(r=>{
  const k=id(r),b=k==='E07'?5800:r[basic],allow=r[gross]-r[basic],over=k==='E08'?220:0,cut=k==='E11'?133.33:0,net=round(b+allow+over-cut)+(k==='E05'?50:0)
  return [k,b,allow,over,cut,0,0,net,k==='E09'?net-100:k==='E11'?null:net]
 })
 const Punches=make('Punches',[['E03','2026-12-01','07:26','15:34'],['E05','2026-12-01','07:38','15:30'],['E07','2026-12-01','07:54','16:20'],['E08','2026-12-01','07:30','18:00'],['E09','2026-12-01','07:35',''],['E03','2026-12-02','07:31','14:45'],['E05','2026-12-02','08:10','15:40'],['E07','2026-12-02','07:28','15:30'],['E08','2026-12-02','07:30','17:15'],['E09','2026-12-02','07:29','15:31']])
 return {Employees,Punches,'Payroll Run':make('Payroll Run',pay)}
}
const groups=[
 ['البداية|Start','home'],
 ['عمليات الموظفين|HR operations','data','time','pay','letters'],
 ['تصميم المنظمة|Organisation design','structure','move','succession','budget','job'],
 ['التدقيق والتطوير|Audit and improvement','audit','maturity'],
 ['المسار المهني|Career','offers','match','interview'],
 ['المعرفة|Knowledge','terms']]
// title | how the result is produced
const titles={home:'نظرة عامة على الملف|Workbook overview',data:'جودة بيانات الموظفين|Employee data quality',time:'تحليل الحضور والبصمة|Attendance and clocks',pay:'مراجعة مسير الرواتب|Payroll checks',letters:'خطابات الموظفين|HR letters',structure:'سلامة الهيكل التنظيمي|Reporting lines',move:'محاكاة نقل موظف|Transfer simulation',succession:'تخطيط التعاقب|Succession planning',budget:'ميزانية القوى العاملة|Annual staffing budget',job:'إعداد الوصف الوظيفي|Job description',audit:'سجل التدقيق|Audit register',maturity:'تقييم نضج الإجراءات|Process maturity',offers:'مقارنة العروض|Compare offers',match:'مطابقة السيرة والوظيفة|CV keyword review',interview:'تدريب المقابلات|Interview practice',terms:'قاموس الموارد البشرية|HR glossary'}
const methods={calc:'حساب من الملف|Calculated from file',input:'حساب من مدخلاتك|Calculated from your inputs',words:'مطابقة كلمات مفتاحية|Keyword matching',self:'تقييم ذاتي|Self-assessment',draft:'مسودة للمراجعة|Draft for review'}
const basis={home:'calc',data:'calc',time:'calc',pay:'calc',letters:'draft',structure:'calc',move:'input',succession:'self',budget:'input',job:'draft',audit:'self',maturity:'self',offers:'input',match:'words',interview:'self'}
const menu=$('modules'),content=$('content')
menu.innerHTML='<select aria-label="'+t('اختر الأداة','Choose a tool')+'">'+groups.map(([name,...keys])=>'<optgroup label="'+tr(name)+'">'+keys.map(k=>'<option value="'+k+'">'+tr(titles[k])+'</option>').join('')+'</optgroup>').join('')+'</select>'+groups.map(([name,...keys])=>'<small>'+tr(name)+'</small>'+keys.map(k=>'<button data-k="'+k+'">'+tr(titles[k])+'</button>').join('')).join('')
let db,file=null,state={},key='',people=[],active=[],pay=[],output=[],offset=0,dirty=false
const say=s=>{$('msg').textContent=s}
const touched=()=>Object.values(state).some(x=>Object.values(x).some(v=>Array.isArray(v)?v.length:v!==''&&v!==0))
const excel=()=>window.XLSX?Promise.resolve(window.XLSX):new Promise((ok,no)=>{const s=document.createElement('script');s.integrity='sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';s.src='/assets/vendor/xlsx-0.20.3.full.min.js?v=127c98d3f1921d01';s.onload=()=>ok(window.XLSX);s.onerror=no;document.head.append(s)})
async function save(sheets,name){
 try{const X=await excel(),wb=X.utils.book_new()
 for(const [sheet,rows] of Object.entries(sheets)){
  const ws=X.utils.aoa_to_sheet(rows);ws['!cols']=rows[0].map(()=>({wch:23}));ws['!autofilter']={ref:ws['!ref']};X.utils.book_append_sheet(wb,ws,sheet)
 }
 wb.Workbook={Views:[{RTL:ar}]}
 X.writeFile(wb,name+'.xlsx')
 }catch{say(t('تعذر تصدير الملف','Export failed'))}
}
$('report').onclick=()=>window.print()
addEventListener('beforeprint',()=>paint(true))
addEventListener('afterprint',()=>paint())
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()})
// Session file: tool inputs only. The employee workbook is never included.
$('keep').onclick=()=>{
 if(!touched())return say(t('لا توجد مدخلات لحفظها بعد.','There are no inputs to save yet.'))
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'hr-hub',version:1,saved:today(),state})],{type:'application/json'}));a.download='HR-Hub-Session.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 dirty=false;say(t('نُزّل ملف الجلسة. قد يتضمن نصوصًا كتبتها، فاحفظه في مكان آمن.','Session file downloaded. It may contain text you entered, so store it safely.'))
}
$('resume').onclick=()=>$('session').click()
$('session').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 try{
  if(f.size>5*1024*1024||!/[.]json$/i.test(f.name))throw 0
  const d=JSON.parse(await f.text());if(d.version!==1||d.app!=='hr-hub'||typeof d.state!=='object')throw 0
  if(touched()&&!confirm(t('استبدال المدخلات الحالية؟','Replace current inputs?')))return
  const next={}
  for(const k of Object.keys(titles)){
   const from=d.state[k];if(!from||typeof from!=='object')continue
   next[k]=Object.create(null)
   for(const [n,v] of Object.entries(from)){
    if(n==='list'&&Array.isArray(v))next[k].list=v.filter(r=>Array.isArray(r)&&r.length===5).slice(0,500).map(r=>r.map(x=>String(x).slice(0,2000)))
    else if(!['__proto__','constructor','prototype'].includes(n)&&/^\w{1,20}$/.test(n)&&['string','number'].includes(typeof v))next[k][n]=typeof v==='number'?v:v.slice(0,50000)
   }
  }
  state=next;dirty=false;show();say(t('تم استرجاع الجلسة.','Session restored.'))
 }catch{say(t('ملف الجلسة غير صالح.','This is not a valid session file.'))}
}
$('upload').onclick=()=>$('book').click()
$('book').onchange=e=>{const f=e.target.files[0];if(f&&(!touched()||confirm(t('فتح الملف يمسح المدخلات الحالية. احفظ الجلسة أولًا إن احتجتها. متابعة؟','Opening a file clears current inputs. Save the session first if you need it. Continue?'))))load(f);e.target.value=''}
$('demo').onclick=()=>{if(!file&&!touched()||confirm(t('الرجوع للمثال ومسح المدخلات الحالية؟','Clear inputs and return to the example?')))replace(example(),null)}
function replace(data,f){
 db=data;file=f;state={};dirty=false;say('')
 people=db.Employees||[];active=people.filter(isActive);pay=db['Payroll Run']||[]
 $('src').textContent=(f?f.name:t('بيانات افتراضية','Example data'))+' · '+active.length+t(' موظف نشط',' active staff')
 show()
}
const readFaults={bookLimit:'ملف غير مدعوم أو كبير. استخدم XLSX حتى 20 ميجابايت وبأوراق أصغر.|Unsupported, large or slow workbook. Use XLSX up to 20 MB with smaller sheets.',password:'الملف محمي بكلمة مرور. احفظ نسخة بدونها ثم أعد المحاولة.|This workbook has a password. Save a copy without one and try again.',header:'لم نجد عمود Employee ID في الصفوف الثمانية الأولى من ورقة |No Employee ID column in the first eight rows of sheet ',sheets:'لا توجد ورقة Employees أو Punches أو Payroll Run في الملف. استخدم قالب العمل.|The workbook has no Employees, Punches or Payroll Run sheet. Use the template.',empty:'الأوراق موجودة لكنها بلا سجلات.|The sheets are there but hold no records.',file:'تعذر قراءة الملف. تأكد أنه بصيغة XLSX.|This file could not be read. Check that it is an XLSX workbook.'}
async function load(f){
 $('upload').disabled=true;say(t('جارٍ التحقق من الملف…','Checking workbook…'))
 try{
  const data=await BookGuard.run('/assets/js/hub-reader.js?v=secure1',f)
  replace(data,f)
 }catch(x){say(tr(readFaults[x?.error||x?.message]||readFaults.file)+(x?.sheet||''))}
 finally{$('upload').disabled=false}
}
function launch(org){
 const path='/'+lang+'/projects/'+(org?'org-chart':'workforce-lab')+'.html'
 if(!file)return window.open(path,'_blank','noopener')
 if(!org&&!db.toolkit)return say(t('لوحة القوى العاملة تتطلب ملف HR Toolkit.','The dashboard requires HR Toolkit.'))
 if(org&&(!active.length||badIDs()))return say(t('راجع الأسماء والأرقام قبل النقل.','Check staff names and IDs first.'))
 if(!confirm(org?t('نقل بيانات الهيكل دون الرواتب إلى تبويب جديد؟','Copy reporting lines without pay into a new tab?'):t('افتح الملف الكامل في لوحة القوى العاملة في تبويب جديد؟','Open the entire workbook in a new dashboard tab?')))return
 const dest=window.open(path+(org?'#selection':'#receive'),'_blank')
 if(!dest)return say(t('اسمح بفتح تبويب جديد','Allow a new tab'))
 const data=org?{type:'org-data',rows:active.map(r=>({id:id(r),name:trim(r.Name),co:trim(r.Company),dept:trim(r.Department),job:trim(r['Job title']),manager:Object.hasOwn(r,'Manager ID')?trim(r['Manager ID']).toUpperCase():null}))}:{type:'hub-file',file}
 function send(e){
  if(e.source!==dest||e.origin!==location.origin||e.data!==(org?'org-ready':'hub-ready'))return
  removeEventListener('message',send)
  if(!dest.closed&&dest.location.pathname===path)dest.postMessage(data,location.origin)
 }
 addEventListener('message',send);setTimeout(()=>removeEventListener('message',send),20000)
}
$('org').onclick=()=>launch(true);$('dashboard').onclick=()=>launch(false)
const badIDs=()=>new Set(people.map(id)).size!==people.length||people.some(r=>!id(r)||!trim(r.Name))
// Keep figures such as -1,200 or 2 / 9 in reading order on Arabic pages.
const show1=v=>typeof v==='number'?'<bdi dir="ltr">'+fmt(v)+'</bdi>':/^[\d\s\/.,%–−-]+$/.test(v)?'<bdi dir="ltr">'+esc(v)+'</bdi>':esc(v)
const desc=s=>'<p>'+tr(s)+'</p>',warn=s=>'<p class="warn">'+tr(s)+'</p>'
const metrics=items=>'<div class="metrics">'+items.map(([k,v,tone])=>'<div'+(tone?' class="'+tone+'"':'')+'>'+tr(k)+'<b>'+show1(v)+'</b></div>').join('')+'</div>'
const field=(k,name,v='',type='number',extra='')=>'<label>'+tr(name)+'<input id="'+k+'" type="'+type+'" value="'+esc(v)+'" '+(type==='number'?'required '+(extra.includes('min=')?'':'min="0" ')+(extra.includes('step=')?'':'step="any" '):'')+extra+'></label>'
const area=(k,name,v='')=>'<label>'+tr(name)+'<textarea id="'+k+'">'+esc(v)+'</textarea></label>'
const opts=(k,name,items,v)=>'<label>'+tr(name)+'<select id="'+k+'">'+items.map(([x,label])=>'<option value="'+esc(x)+'"'+(x===v?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>'
const staff=(k,title,none=false,list=active)=>opts(k,title,[...(none?[['',t('بدون','None')]]:[]),...list.map(r=>[id(r),id(r)+' · '+r.Name])])
const num=k=>$(k).valueAsNumber,val=k=>trim($(k).value),label=k=>$(k).selectedOptions[0].textContent
const fields=(...items)=>'<div class="fields">'+items.join('')+'</div>'
const who=k=>trim(people.find(r=>id(r)===k)?.Name)
const copy='<div class="row"><button type="button" data-copy>'+t('نسخ النص','Copy text')+'</button><button type="button" data-print>'+t('طباعة / PDF','Print / PDF')+'</button></div>'
const plain=s=>'<div class="output">'+esc(s)+'</div>'
const sheet=(s,title='')=>'<p class="hint">'+t('النص قابل للتعديل قبل النسخ أو الطباعة. تغيير الحقول أعلاه يعيد كتابته.','You can edit the text before copying or printing. Changing a field above rewrites it.')+'</p><div class="output doc" contenteditable="true" role="textbox" aria-multiline="true" aria-label="'+t('المسودة','Draft')+'">'+esc(s).replace(esc(title),x=>x&&'<strong>'+x+'</strong>')+'</div>'+copy
const bars=rows=>'<div class="bars">'+rows.map(([k,v,n,goal])=>'<div><span>'+esc(k)+'</span><i>'+(goal?'<u style="inset-inline-start:'+goal+'%"></u>':'')+'<s style="width:'+(v||0)+'%"></s></i><b>'+show1(n)+'</b></div>').join('')+'</div>'
function table(cols,rows){
 if(!rows.length){output=[];return warn('لا توجد سجلات مطابقة|No matching rows')}
 output=[cols.map(tr),...rows];offset=0
 return '<div id="table"></div><div class="row"><button type="button" id="download">'+t('تصدير الكل','Export all')+' · Excel</button><button id="prev" type="button" aria-label="'+t('الصفحة السابقة','Previous page')+'">'+t('›','‹')+'</button><span id="pos"></span><button id="next" type="button" aria-label="'+t('الصفحة التالية','Next page')+'">'+t('‹','›')+'</button></div>'
}
function paint(printing=false){
 if(!$('table')||!output.length)return
 const row=(a,h)=>'<tr'+(h==='td'&&String(a.at(-1)).startsWith('⚠')?' class="flag"':'')+'>'+a.map(v=>'<'+h+'>'+show1(v)+'</'+h+'>').join('')+'</tr>'
 $('table').innerHTML='<div class="scroll" tabindex="0"><table><thead>'+row(output[0],'th')+'</thead><tbody>'+(printing?output.slice(1):output.slice(offset+1,offset+51)).map(r=>row(r,'td')).join('')+'</tbody></table></div>'
 $('pos').innerHTML=show1((offset+1)+'–'+Math.min(output.length-1,offset+50)+' / '+(output.length-1))
 $('prev').disabled=!offset;$('next').disabled=offset+51>=output.length
 $('prev').onclick=()=>{offset-=50;paint()};$('next').onclick=()=>{offset+=50;paint()}
 $('download').onclick=()=>save({Results:output},'HR-'+key)
}
content.onclick=async e=>{
 const d=e.target.dataset
 if('print' in d)window.print()
 if('copy' in d){
  const node=e.target.closest('#answer').querySelector('.output')
  try{await navigator.clipboard.writeText(node.innerText)}
  catch{const r=document.createRange();r.selectNodeContents(node);getSelection().removeAllRanges();getSelection().addRange(r);document.execCommand('copy')}
  e.target.textContent=t('تم النسخ ✓','Copied ✓');setTimeout(()=>{e.target.textContent=t('نسخ النص','Copy text')},1800)
 }
}
// live: recalculate while typing. Tools that add to a register run only on submit.
function tool(html,fn,{run=true,live=true,go}={}){
 content.innerHTML='<form id="task">'+html+(live?'':'<button class="go">'+(go||t('عرض النتيجة','Show result'))+'</button>')+'</form><div id="answer" aria-live="polite"></div>'
 const form=$('task')
 for(const el of form.querySelectorAll('[id]'))if(Object.hasOwn(state[key],el.id))el.value=state[key][el.id]
 const calc=()=>{try{$('answer').innerHTML=fn();paint()}catch(e){console.error(e);$('answer').innerHTML=warn('راجع المدخلات|Check the inputs')}}
 form.oninput=e=>{
  if(!e.target.id)return
  state[key][e.target.id]=e.target.value;dirty=true
  if(live&&form.checkValidity())calc();else if(live)$('answer').innerHTML=warn('أكمل الحقول المطلوبة بقيم صحيحة|Complete the required fields with valid values')
 }
 form.onsubmit=e=>{e.preventDefault();if(form.reportValidity())calc()}
 if((run||Object.keys(state[key]).length&&live)&&form.checkValidity())calc()
}
const tools={}
function dataRows(){
 const dup=duplicates(people.map(id))
 return people.map(r=>{
  const issues=[]
  if(!id(r))issues.push(t('رقم ناقص','Missing ID'));else if(dup.has(id(r)))issues.push(t('رقم مكرر','Duplicate ID'))
  for(const k of ['Name','Company','Department','Job title'])if(!trim(r[k]))issues.push(tr(headings[k])+t(' ناقص',' missing'))
  if(!numeric(r[basic])||r[basic]<=0)issues.push(t('الأساسي ناقص أو غير صحيح','Basic pay missing or invalid'))
  if(!numeric(r[gross]))issues.push(t('الإجمالي ناقص','Gross pay missing'));else if(numeric(r[basic])&&r[gross]<r[basic])issues.push(t('الإجمالي أقل من الأساسي','Gross below basic'))
  const note=trim(r['Record check']);if(note&&note!=='OK')issues.push('HR Toolkit: '+note)
  return [r.row,id(r),trim(r.Name),issues.length?'⚠ '+issues.join(' • '):'✓']
 })
}
const flagged=rows=>rows.filter(r=>String(r.at(-1)).startsWith('⚠')).length
function timeRows(o){
 const raw=db.Punches?.length
 return {raw,rows:raw?core.punches(db.Punches,o):core.summaries(db.Attendance||[])}
}
const shift={start:450,end:930,grace:10,mode:'deduct',floor:0}
tools.home=()=>{
 const d=dataRows(),time=timeRows(shift),p=core.payroll(pay,people),linked=active.some(r=>trim(r['Manager ID'])),l=linked&&!badIDs()?core.lines(active):[]
 const broken=l.filter(r=>r.depth<0).length,bad=time.rows.filter(r=>r.code).length
 const cards=[
  ['data',people.length?flagged(d):null,'سجلات موظفين تحتاج مراجعة|Employee records to review','من |Out of ',people.length],
  ['time',time.rows.length?bad:null,'سجلات حضور ناقصة أو غير صالحة|Missing or invalid attendance rows','من |Out of ',time.rows.length],
  ['pay',pay.length?p.review:null,'سطور رواتب تحتاج مراجعة|Payroll lines to review','مجموع فروق السداد QAR |Payment gaps QAR ',p.gaps],
  ['structure',l.length?broken:null,'موظفون مسارهم الإداري غير مكتمل|Employees with a broken reporting path','من |Out of ',l.length]]
 content.innerHTML=(file?'':'<p class="hint">'+t('هذه بيانات افتراضية فيها أخطاء مقصودة. افتح ملف Excel لتشغيل الفحوص على بياناتك.','This example contains deliberate errors. Open an Excel file to run the checks on your own data.')+'</p>')+
 '<div class="cards">'+cards.map(([k,v,name,note,n])=>'<a href="#'+k+'" class="'+(v===null?'none':v?'alert':'fine')+'"><small>'+tr(titles[k])+'</small><b>'+(v===null?'—':fmt(v))+'</b><span>'+(v===null?t('لا توجد بيانات لهذا الفحص في الملف','No data for this check in the file'):tr(name))+'</span>'+(v===null?'':'<em>'+tr(note)+fmt(n)+'</em>')+'</a>').join('')+'</div>'+
 '<h3>'+t('كيف تُنتج كل أداة نتيجتها؟','How does each tool reach its result?')+'</h3><dl class="method">'+[
  ['calc','قواعد حسابية ثابتة على بيانات الملف. راجع السجلات المستبعدة قبل الاعتماد على المجموع.|Fixed arithmetic rules on the workbook. Review excluded rows before relying on a total.'],
  ['input','نتيجة مدخلاتك وافتراضاتك. دقتها من دقة الأرقام التي تكتبها.|Your inputs and assumptions. The result is as accurate as the numbers you enter.'],
  ['words','مقارنة كلمات ومرادفات محددة. لا تفهم المعنى ولا تقيّم جودة الخبرة.|Compares words and listed synonyms. It does not read meaning or judge experience.'],
  ['self','رأيك المدعوم بالأدلة. في التدقيق، أي بند بلا دليل يُحسب «جزئي».|Your own rating with evidence. In the audit, a claim without evidence counts as partial.']
 ].map(([k,s])=>'<div><dt class="tag '+k+'">'+tr(methods[k])+'</dt><dd>'+tr(s)+'</dd></div>').join('')+'</dl>'
}
tools.data=()=>{
 const headers=[...schema.Employees.filter(k=>!['Manager ID','Join date'].includes(k)||people.some(r=>Object.hasOwn(r,k)))],rows=dataRows()
 const clean=people.map(r=>headers.map(k=>k==='Join date'?day(r[k])||r[k]||'':typeof r[k]==='string'?trim(r[k]).replace(/\s+/g,' '):r[k]??''))
 content.innerHTML=desc('نسخة التنظيف تزيل المسافات الزائدة وتبقي كل السجلات. الحالة الفارغة تُعامل كنشطة.|The cleaned copy trims extra spaces and keeps every record. A blank status counts as active.')+metrics([['السجلات|Rows',people.length],['للمراجعة|To review',flagged(rows),flagged(rows)?'bad':''],['أرقام مكررة|Duplicate IDs',duplicates(people.map(id)).size]])+(people.length?'<button id="clean">'+t('تنزيل نسخة منظفة','Download cleaned copy')+'</button>':'')+table(['الصف|Row','الرقم|ID','الاسم|Name','المراجعة|Review'],rows.sort((a,b)=>String(b[3]).startsWith('⚠')-String(a[3]).startsWith('⚠')))
 if($('clean'))$('clean').onclick=()=>save({Employees:[headers,...clean]},'Employees-Cleaned')
 paint()
}
const punchFaults={id:'الرقم ناقص|Missing ID',date:'تاريخ غير صحيح|Invalid date',dup:'يوم مكرر|Duplicate day',both:'لا توجد بصمات|No punches',in:'بصمة دخول ناقصة|Missing clock-in',out:'بصمة خروج ناقصة|Missing clock-out',time:'قيمة غير صحيحة|Invalid value',order:'الخروج قبل الدخول|Out before in',long:'أطول من 18 ساعة|Over 18 hours'}
tools.time=()=>{
 if(!db.Punches?.length&&!db.Attendance?.length)return content.innerHTML=warn('أضف ورقة Punches أو Attendance إلى الملف|Add a Punches or Attendance sheet to the workbook')
 const raw=db.Punches?.length
 tool(desc(raw?'المصدر: ورقة Punches. الوقت الإضافي هنا للمراجعة، ولا يُصرف دون اعتماد.|Source: Punches sheet. Extra time is for review and needs approval before payment.':'المصدر: ورقة Attendance، وتُقرأ الأرقام كما سُجلت. إعدادات الوردية لا تؤثر فيها.|Source: Attendance sheet, read as recorded. Shift settings do not apply.')+(raw?fields(field('start','بداية الوردية|Shift start','07:30','time','required'),field('end','نهاية الوردية|Shift end','15:30','time','required'),field('grace','السماح بالدقائق|Grace minutes',10,'number','max="120"'),opts('mode','بعد تجاوز السماح|Once grace is passed',[['deduct',t('احسب ما زاد عن السماح','Count minutes beyond grace')],['full',t('احسب التأخير كاملًا','Count the full delay')]]),field('floor','أقل وقت إضافي بالدقائق|Minimum extra minutes',0,'number','max="240"')):'')+opts('group','عرض النتائج|Show results',[['day',t('يوم بيوم','Day by day')],['person',t('ملخص لكل موظف','Summary by employee')]]),()=>{
  const o=raw?{start:clock(val('start')),end:clock(val('end')),grace:num('grace'),mode:val('mode'),floor:num('floor')}:shift
  if(o.start===o.end)return warn('راجع وقت الوردية|Check shift times')
  const {rows}=timeRows(o),good=rows.filter(r=>!r.code),by=new Map()
  for(const r of rows){const x=by.get(r.id)||[r.id,who(r.id),0,0,0,0,0];if(r.code)x[6]++;else{x[2]++;x[3]+=r.late;x[4]+=r.early;x[5]+=r.extra}by.set(r.id,x)}
  const each=val('group')==='person'
  return metrics([['تأخير بالدقائق|Late minutes',sum(good.map(r=>r.late))],['انصراف مبكر بالدقائق|Early exit minutes',raw?sum(good.map(r=>r.early)):'—'],['وقت إضافي بالساعات|Extra hours',sum(good.map(r=>r.extra))/60],['سجلات مستبعدة|Excluded rows',rows.length-good.length,rows.length>good.length?'bad':'']])+
  (each?table(['الرقم|ID','الاسم|Name','أيام صالحة|Valid days','تأخير د|Late min','مبكر د|Early min','إضافي د|Extra min','مستبعد|Excluded'],[...by.values()].sort((a,b)=>b[3]-a[3])):
  table(['الرقم|ID','الاسم|Name','التاريخ|Date','تأخير د|Late min','مبكر د|Early min','إضافي د|Extra min','المراجعة|Review'],rows.map(r=>r.code?[r.id,who(r.id),r.date,'—','—','—','⚠ '+tr(punchFaults[r.code])]:[r.id,who(r.id),r.date,r.late,r.early,r.extra,'✓'])))
 })
}
const payFaults={id:'الرقم ناقص|Missing ID',dup:'رقم مكرر|Duplicate ID',unknown:'غير موجود في Employees|Not in Employees',left:'موظف غير نشط|Inactive employee',parts:'بنود ناقصة: |Missing: ',net:'الصافي لا يطابق البنود|Net does not match components',basic:'الأساسي يختلف عن سجل الموظف|Basic differs from employee record',unpaid:'الدفع غير مسجل|Payment not recorded',over:'مدفوع بالزيادة|Overpaid',under:'مدفوع بالنقص|Underpaid',negative:'قيمة سالبة|Negative value',absent:'موظف نشط خارج المسير|Active but not in payroll'}
tools.pay=()=>{
 if(!pay.length)return content.innerHTML=warn('أضف ورقة Payroll Run إلى الملف|Add a Payroll Run sheet to the workbook')
 const r=core.payroll(pay,people)
 const counts=new Map();for(const x of r.rows)for(const c of x.codes)counts.set(c,(counts.get(c)||0)+1)
 content.innerHTML=desc('ملف لشهر واحد، مع صفر للبنود غير المطبقة. الصافي المحسوب = الأساسي + البدلات + الإضافي − خصم الغياب − خصم الإجازة + التسويات. فرق السداد = المدفوع − الصافي.|One month per file, with zero for unused items. Calculated net = basic + allowances + overtime − absence cut − leave cut + adjustments. Payment gap = paid − net.')+
 metrics([['سطور للمراجعة|Lines to review',r.review,r.review?'bad':''],['نشطون خارج المسير|Active, not in payroll',r.absent,r.absent?'bad':''],['دفعات مقارنة|Payments compared',r.pairs],['مجموع فروق السداد · QAR|Total payment gaps · QAR',r.gaps,r.gaps?'bad':'']])+
 (counts.size?'<p class="chips">'+[...counts].sort((a,b)=>b[1]-a[1]).map(([c,n])=>'<span>'+tr(payFaults[c]).replace(/: $/,'')+' <b>'+n+'</b></span>').join('')+'</p>':'')+
 table(['الرقم|ID','الاسم|Name','المحسوب|Calculated','الصافي|Net','المدفوع|Paid','الفرق|Gap','المراجعة|Review'],[...r.rows].sort((a,b)=>!!b.codes.length-!!a.codes.length).map(x=>[x.id,who(x.id),x.calc??'—',x.net??'—',x.paid??'—',x.gap??'—',x.codes.length?'⚠ '+x.codes.map(c=>tr(payFaults[c])+(c==='parts'?x.gone.map(k=>tr(headings[k])).join(t('، ',', ')):'')).join(' • '):'✓']))
 paint()
}
const roster=()=>active.length&&!badIDs()
const need='أصلح الأرقام المكررة والأسماء الناقصة في «جودة بيانات الموظفين» أولًا|Fix duplicate IDs and missing names in “Employee data quality” first'
tools.structure=()=>tool(field('span','حد المرؤوسين المباشرين للمراجعة|Direct report limit for review',8,'number','min="1" step="1"'),()=>{
 if(!roster())return warn(need)
 if(active.every(r=>!trim(r['Manager ID'])))return warn('أضف Manager ID في ورقة Employees. لا نستنتج التبعية من المسمى.|Add Manager ID to Employees. Titles do not determine reporting lines.')
 const l=core.lines(active),limit=num('span'),managers=l.filter(r=>r.reports)
 return metrics([['مديرون|Managers',managers.length],['المستويات|Levels',Math.max(0,...l.map(r=>r.depth))],['متوسط المرؤوسين|Average reports',managers.length?sum(managers.map(r=>r.reports))/managers.length:0],['أعلى الهيكل|Top level',l.filter(r=>!r.manager).length],['مسارات ناقصة|Broken paths',l.filter(r=>r.depth===-2).length,l.some(r=>r.depth===-2)?'bad':''],['مسارات دائرية|Circular paths',l.filter(r=>r.depth===-1).length,l.some(r=>r.depth===-1)?'bad':'']])+
 table(['الرقم|ID','الاسم|Name','المدير|Manager','المستوى|Level','مرؤوسون|Reports','المراجعة|Review'],l.map(r=>[r.id,who(r.id),r.manager?r.manager+(who(r.manager)?' · '+who(r.manager):''):'—',r.depth<0?'—':r.depth,r.reports,r.depth===-1?t('⚠ يتصل بحلقة','⚠ Circular path'):r.depth===-2?t('⚠ المدير غير موجود أو غير نشط','⚠ Manager missing or inactive'):r.reports>limit?t('⚠ يتجاوز حد المرؤوسين','⚠ Over report limit'):'✓']))
})
const costs=k=>active.every(r=>numeric(r[k])&&r[k]>=0)?sum(active.map(r=>r[k])):null
tools.move=()=>{
 if(!roster())return content.innerHTML=warn(need)
 const depts=[...new Set(active.map(r=>trim(r.Department)).filter(Boolean))]
 tool(desc('الأثر على الراتب الإجمالي فقط. الملف الأصلي لا يتغير.|Effect on gross pay only. The workbook does not change.')+fields(staff('who','الموظف|Employee'),field('to','القسم المستهدف|Target department','','text','required list="depts"'),field('raise','تعديل شهري (+ أو −)|Monthly change (+ or −)',0,'number','min="-1000000"'),field('once','تكلفة لمرة واحدة|One-off cost',0))+'<datalist id="depts">'+depts.map(d=>'<option value="'+esc(d)+'">').join('')+'</datalist>',()=>{
 const r=active.find(x=>id(x)===val('who')),dest=val('to'),base=costs(gross),delta=num('raise'),from=trim(r.Department)
 if(base===null)return warn('راجع الرواتب الإجمالية الناقصة|Check missing gross salaries')
 if(!from)return warn('الموظف بلا قسم في الملف|This employee has no department in the file')
 if(dest===from)return warn('اختر قسمًا مختلفًا|Choose a different department')
 if(r[gross]+delta<0)return warn('التعديل أكبر من الراتب|The reduction exceeds current pay')
 const reports=active.filter(x=>trim(x['Manager ID']).toUpperCase()===id(r)).length
 return (depts.includes(dest)?'':warn('القسم غير موجود في الملف وسيُحسب كقسم جديد|This department is not in the file and is treated as new'))+(reports?'<p class="warn">'+t('له مرؤوسون مباشرون: '+reports+'. حدد مديرًا بديلًا لهم.','Direct reports: '+reports+'. Assign them another manager.')+'</p>':'')+
 metrics([['الإجمالي قبل شهريًا|Monthly before',base],['الإجمالي بعد شهريًا|Monthly after',base+delta],['فرق أول 12 شهرًا|First 12 months',delta*12+num('once')]])+table(['القسم|Department','عدد قبل|Staff before','عدد بعد|Staff after','QAR قبل|QAR before','QAR بعد|QAR after'],[from,dest].map((d,i)=>{
 const group=active.filter(x=>trim(x.Department)===d),old=sum(group.map(x=>x[gross]))
 return [d,group.length,group.length+(i?1:-1),old,old+(i?r[gross]+delta:-r[gross])]
 }))
 },{run:false})
}
tools.budget=()=>tool(desc('ميزانية سنة كاملة للموظفين النشطين الحاليين دون مغادرات. أضف التأمين والتذاكر ونهاية الخدمة في التكاليف الأخرى.|Full-year budget for current active staff with no leavers. Add insurance, tickets and end-of-service cost under other costs.')+fields(field('increase','نسبة الزيادة %|Raise %',5,'number','max="100"'),opts('basis','الزيادة على|Raise applies to',[['basic',t('الراتب الأساسي','Basic pay')],['gross',t('الراتب الإجمالي','Gross pay')]]),field('from','شهر بدء الزيادة|Raise start month',1,'number','min="1" max="12" step="1"'),field('hires','عدد التعيينات|New hires',2,'number','step="1"'),field('rate','إجمالي راتب كل تعيين|Gross pay per hire',5000),field('month','شهر بدء التعيينات|Hire start month',4,'number','min="1" max="12" step="1"'),field('extra','تكاليف سنوية أخرى|Other annual costs',0)),()=>{
 const g=costs(gross),b=costs(basic)
 if(!roster())return warn(need)
 if(g===null||b===null)return warn('راجع الرواتب الناقصة في بيانات الموظفين|Check missing pay in employee data')
 const r=core.budget({gross:g,basic:b,count:active.length,basis:val('basis'),raise:num('increase'),raiseMonth:num('from'),hires:num('hires'),rate:num('rate'),month:num('month'),extra:num('extra')})
 return metrics([['الوضع الحالي سنويًا|Current annual',r.base],['أثر الزيادة|Raise',r.raises],['أثر التعيينات|New hires',r.recruits],['تكاليف أخرى|Other costs',num('extra')],['الميزانية المقترحة|Proposed budget',r.total],['نسبة النمو|Growth',r.base?fmt((r.total/r.base-1)*100)+'%':'—']])+table(['الشهر|Month','العدد|Staff','الحاليون|Existing','التعيينات|Hires','الإجمالي|Total'],r.rows)
})
tools.succession=()=>{
 if(!roster())return content.innerHTML=warn(need)
 const listed=state[key].list??=[]
 tool(desc('اختر البديل بناءً على أدلة موثقة. إضافة الدور نفسه مرة أخرى تحدّث سجله.|Choose a backup using documented evidence. Adding the same role again updates it.')+fields(staff('owner','شاغل الدور|Incumbent'),staff('backup','البديل|Backup',true),opts('ready','الجاهزية|Readiness',['الآن|Now','خلال سنة|Within a year','أكثر من سنة|Over a year'].map(x=>[tr(x),tr(x)])))+area('development','خطوة التطوير أو التغطية|Development or cover action'),()=>{
 if(val('owner')===val('backup'))return warn('اختر شخصًا آخر|Choose a different person')
 const item=[val('owner'),trim(active.find(r=>id(r)===val('owner'))['Job title']),val('backup')||'—',val('backup')?val('ready'):t('⚠ بدون بديل','⚠ No cover'),val('development')]
 const i=listed.findIndex(x=>x[0]===item[0]);if(i<0)listed.push(item);else listed[i]=item
 dirty=true;return register()
 },{run:false,live:false,go:t('إضافة إلى السجل','Add to register')})
 $('task').querySelector('.go').insertAdjacentHTML('afterend',' <button type="button" id="drop">'+t('حذف دور الموظف المختار','Remove selected role')+'</button>')
 const now=t('الآن','Now')
 function register(){
  if(!listed.length)return ''
  const open=listed.filter(x=>x[2]==='—').length,ready=listed.filter(x=>x[2]!=='—'&&x[3]===now).length
  return metrics([['أدوار مسجلة|Roles listed',listed.length],['بديل جاهز الآن|Backup ready now',ready],['بدون بديل|No backup',open,open?'bad':'']])+table(['شاغل الدور|Incumbent','الدور|Role','البديل|Backup','الإجراء|Action','الجاهزية|Readiness'],listed.map(x=>[x[0]+' · '+who(x[0]),x[1],x[2]==='—'?'—':x[2]+' · '+who(x[2]),x[4],x[3]]))
 }
 const refresh=()=>{$('answer').innerHTML=register();paint()}
 $('drop').onclick=()=>{const i=listed.findIndex(x=>x[0]===val('owner'));if(i>=0){listed.splice(i,1);dirty=true;refresh()}}
 refresh()
}
tools.letters=()=>{
 if(!roster())return content.innerHTML=warn(need)
 tool(desc('مسودة تحتاج مراجعة وتوقيعًا معتمدًا. لا يظهر الراتب إلا في خطاب الراتب.|A draft that needs review and an authorised signature. Pay appears only in the salary letter.')+fields(opts('kind','نوع الخطاب|Letter type',[['work',t('إثبات عمل','Employment')],['pay',t('تعريف بالراتب','Salary')],['past',t('شهادة خبرة','Experience')]]),staff('person','الموظف|Employee',false,people),opts('tongue','لغة الخطاب|Letter language',[['ar','العربية'],['en','English']],lang),field('recipient','موجه إلى|Addressed to',t('من يهمه الأمر','To whom it may concern'),'text','required'),field('date','التاريخ|Date',today(),'date','required'),field('ref','الرقم المرجعي|Reference','','text'),field('signer','اسم الموقّع وصفته|Signatory name and title','','text')),()=>{
 const r=people.find(x=>id(x)===val('person')),kind=val('kind'),A=val('tongue')==='ar',w=(a,b)=>A?a:b,co=trim(r.Company),job=trim(r['Job title']),said=d=>d&&(A?d.split('-').reverse().join('/'):new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})),join=said(day(r['Join date'])),last=said(day(r['Last working day']))
 if(!co||!job)return warn('الشركة أو المسمى ناقص في سجل الموظف|Company or job title is missing from this record')
 if(kind!=='past'&&!isActive(r))return warn('هذا الموظف غير نشط. استخدم شهادة الخبرة.|This employee is inactive. Use the experience letter.')
 if(kind==='pay'&&(!numeric(r[gross])||!numeric(r[basic])))return warn('الراتب ناقص في سجل الموظف|Pay is missing from this record')
 const head=[w('التاريخ: ','Date: ')+said(val('date')),val('ref')&&w('المرجع: ','Reference: ')+val('ref')].filter(Boolean).join('\n')
 const title={work:w('شهادة إثبات عمل','Employment certificate'),pay:w('شهادة راتب','Salary certificate'),past:w('شهادة خبرة','Experience certificate')}[kind]
 const person=w('السيد/السيدة ','Mr/Ms ')+trim(r.Name)+w('، الرقم الوظيفي ',', employee ID ')+id(r)
 const body=kind==='past'?w('تشهد '+co+' بأن '+person+'، عمل/ت لديها بوظيفة '+job+(join?' من '+join:'')+(last?' حتى '+last:isActive(r)?' وحتى تاريخه':'')+'.','This certifies that '+person+', '+(isActive(r)?'has worked':'worked')+' for '+co+' as '+job+(join?' from '+join:'')+(last?' to '+last:isActive(r)?' to date':'')+'.'):
  w('تشهد '+co+' بأن '+person+'، يعمل/تعمل لديها بوظيفة '+job+(join?' منذ '+join:'')+'، ولا يزال/تزال على رأس العمل.','This certifies that '+person+', is employed by '+co+' as '+job+(join?' since '+join:'')+'.')
 const money=kind==='pay'?'\n\n'+w('تفاصيل الراتب الشهري بالريال القطري:\nالراتب الأساسي: '+fmt(r[basic])+'\nالبدلات: '+fmt(round(r[gross]-r[basic]))+'\nالإجمالي: '+fmt(r[gross]),'Monthly pay in Qatari riyals:\nBasic salary: '+fmt(r[basic])+'\nAllowances: '+fmt(round(r[gross]-r[basic]))+'\nGross total: '+fmt(r[gross])):''
 const close=w('صدرت هذه الشهادة بناءً على طلب صاحب الشأن، دون أدنى مسؤولية على الشركة تجاه حقوق الغير.','This certificate is issued at the employee’s request and creates no liability for the company toward third parties.')
 const missing=!join?warn('أضف عمود Join date إلى ورقة Employees ليظهر تاريخ المباشرة|Add a Join date column to Employees to include the start date'):kind==='past'&&!isActive(r)&&!last?warn('آخر يوم عمل غير مسجل. أضفه إلى النص قبل الإصدار.|Last working day is not recorded. Add it to the text before issuing.'):''
 const text=head+'\n\n'+title+'\n\n'+(A?'السادة / ':'')+val('recipient')+'\n\n'+body+money+'\n\n'+close+'\n\n'+(val('signer')||w('الموارد البشرية','Human Resources'))+'\n'+w('التوقيع والختم: ','Signature and stamp: ')+'____________________'
 return missing+sheet(text,title).replace('class="output doc"','class="output doc" dir="'+w('rtl','ltr')+'" lang="'+val('tongue')+'"')
 })
}
tools.job=()=>{
 tool(opts('preset','ابدأ من نموذج|Start from a sample',[['',t('صفحة فارغة','Blank')],...Object.entries(window.hubRoles).map(([k,r])=>[k,tr(r[0])])])+fields(field('role','الوظيفة|Role','','text','required'),field('reports','يرفع تقاريره إلى|Reports to','','text','required'))+area('purpose','الغرض من الوظيفة|Purpose')+'<p class="hint">'+t('اكتب بندًا واحدًا في كل سطر.','Write one item per line.')+'</p>'+area('duties','المسؤوليات|Responsibilities')+area('goals','مؤشرات النجاح|Success measures')+area('skills','المتطلبات|Requirements'),()=>{
 const block=(k,title)=>val(k)?'\n\n'+t(...title.split('|'))+'\n'+val(k).split('\n').map(trim).filter(Boolean).map(x=>'• '+x).join('\n'):''
 const gaps=[['purpose','الغرض|purpose'],['duties','المسؤوليات|responsibilities'],['goals','مؤشرات النجاح|success measures'],['skills','المتطلبات|requirements']].filter(([k])=>!val(k)).map(x=>tr(x[1]))
 return (gaps.length?'<p class="warn">'+t('أقسام فارغة: ','Empty sections: ')+gaps.join(t('، ',', '))+'</p>':'')+sheet(val('role')+'\n'+t('المدير المباشر: ','Reports to: ')+val('reports')+(val('purpose')?'\n\n'+t('الغرض','Purpose')+'\n'+val('purpose'):'')+block('duties','المسؤوليات|Responsibilities')+block('goals','مؤشرات النجاح|Success measures')+block('skills','المتطلبات|Requirements'))
 },{run:false})
 const ids=['role','reports','purpose','duties','goals','skills']
 $('preset').onchange=()=>{
  const r=window.hubRoles[val('preset')]
  const before=state.job.last||'',written=ids.some(k=>val(k))
  if(r&&written&&!confirm(t('استبدال النص الحالي بالنموذج؟','Replace the current text with the sample?'))){$('preset').value=before;state.job.preset=before;return}
  if(!r)return
  ids.forEach((k,i)=>{$(k).value=tr(r[i]).replaceAll(';','\n');state.job[k]=$(k).value});state.job.last=val('preset')
  $('task').requestSubmit()
 }
}
tools.offers=()=>{
 const items=[['salary','راتب شهري ثابت|Fixed monthly pay',0],['cost','تكاليف شهرية عليك|Your monthly costs',0],['bonus','مكافأة سنوية متوقعة|Expected yearly bonus',0],['benefit','قيمة المزايا السنوية|Yearly value of benefits',0],['once','مبلغ لمرة واحدة (+ أو −)|One-off amount (+ or −)',0,'min="-10000000"'],['hours','ساعات العمل أسبوعيًا|Weekly hours',48,'min="1" max="112"']]
 tool(desc('استخدم العملة نفسها للعرضين. اكتب المزايا بقيمتها لك، مثل السكن والتذاكر والتأمين.|Use the same currency for both. Enter benefits at their value to you, such as housing, tickets and insurance.')+'<div class="pair">'+['A','B'].map(k=>'<fieldset><legend>'+t('العرض ','Offer ')+k+'</legend>'+items.map(([n,l,v,x])=>field(n+k,l,v,'number',x||'')).join('')+'</fieldset>').join('')+'</div>',()=>{
 const o=['A','B'].map(k=>{const y=12*(num('salary'+k)-num('cost'+k))+num('bonus'+k)+num('benefit'+k);return {year:y,first:y+num('once'+k),hour:y/(num('hours'+k)*52),fixed:12*num('salary'+k)}})
 if(!o[0].fixed||!o[1].fixed)return warn('أدخل الراتب الشهري للعرضين|Enter monthly pay for both offers')
 const [a,b]=o,gap=b.year-a.year,best=gap>0?'B':'A',flip=Math.sign(b.hour-a.hour)*Math.sign(gap)<0
 return '<p class="verdict">'+(gap?t('العرض '+best+' أعلى بقيمة '+fmt(Math.abs(gap))+' سنويًا.','Offer '+best+' is worth '+fmt(Math.abs(gap))+' more per year.'):t('العرضان متساويان في القيمة السنوية.','Both offers have the same yearly value.'))+(flip?' '+t('لكن العرض الآخر أعلى في قيمة الساعة.','However, the other offer is worth more per hour.'):'')+'</p>'+table(['البند|Item','A','B','B − A'],[['القيمة السنوية|Yearly value','year'],['قيمة السنة الأولى|First-year value','first'],['قيمة ساعة العمل|Value per working hour','hour'],['الراتب الثابت سنويًا|Yearly fixed pay','fixed']].map(([n,k])=>[tr(n),round(a[k]),round(b[k]),round(b[k]-a[k])]))+desc('تقدير قبل أي ضرائب. لا يقيس الاستقرار أو فرص التطور أو بيئة العمل.|Estimate before any taxes. It does not measure stability, growth or working environment.')
 },{run:false})
}
tools.match=()=>tool(desc('تقارن الأداة الكلمات ومرادفات شائعة بالعربي والإنجليزي. النسبة لا تتوقع قبول الطلب. أضف إلى سيرتك ما تستطيع إثباته فقط.|Compares words and common Arabic and English synonyms. The percentage does not predict selection. Add only skills you can prove.')+area('cv','نص السيرة الذاتية|CV text')+area('vacancy','نص إعلان الوظيفة|Job advertisement')+field('important','مصطلحات أساسية مفصولة بفواصل (اختياري)|Essential terms, comma separated (optional)','','text'),()=>{
 if(!val('cv')||!val('vacancy')&&!val('important'))return '<p class="hint">'+t('الصق السيرة والإعلان لعرض النتيجة.','Paste both texts to see the result.')+'</p>'
 const r=core.match(val('cv'),val('vacancy'),val('important'),window.hubSkills)
 if(!r.items.length)return warn('لم نجد مصطلحات واضحة في الإعلان. اكتب المصطلحات الأساسية يدويًا.|No clear terms found in the advertisement. Enter essential terms yourself.')
 const kinds={required:'أساسي|Essential',skill:'مهارة في الإعلان|Skill in advertisement',word:'كلمة متكررة|Frequent word'},gone=r.items.filter(x=>!x.found),name=x=>tr(x.label)
 return metrics([['تغطية المصطلحات|Term coverage',Math.round(100*r.found/r.items.length)+'%'],['موجودة|Found',r.found+' / '+r.items.length],['خبرة مذكورة في الإعلان|Experience mentioned',r.years?r.years+t(' سنوات',' years'):'—']])+
 (r.items[0].kind==='word'?warn('لم نتعرف على مهارات محددة، فاستخدمنا الكلمات المتكررة. النتيجة أقل دقة.|No known skills were recognised, so frequent words were used. This result is less reliable.'):'')+
 (gone.length?'<h3>'+t('راجعها في سيرتك','Review in your CV')+'</h3><p class="chips">'+gone.map(x=>'<span>'+esc(name(x))+'</span>').join('')+'</p>':'')+
 table(['المصطلح|Term','النوع|Type','في السيرة|In CV'],[...r.items].sort((a,b)=>a.found-b.found).map(x=>[name(x),tr(kinds[x.kind]),x.found?'✓':t('⚠ غير موجود','⚠ Not found')]))
})
tools.interview=()=>{
 const list=window.hubQuestions,i=Math.min(list.length-1,+state[key].pick||0),parts=['الموقف|Situation','المطلوب منك|Task','ما فعلته أنت|Action','النتيجة والدليل|Result and evidence']
 tool(opts('pick','السؤال|Question',list.map(([g,q],n)=>[String(n),tr(g)+' · '+tr(q)]),String(i))+parts.map((k,j)=>area('story'+i+'_'+j,k)).join(''),()=>{
 const text=parts.map((_,j)=>val('story'+i+'_'+j)),words=text.map(s=>s.split(/\s+/).filter(Boolean).length),all=sum(words)
 if(!all)return '<p class="hint">'+t('اكتب إجابتك بنقاط قصيرة ثم تدرّب عليها بصوت مسموع.','Write short notes, then practise out loud.')+'</p>'
 const checks=[[words.every(n=>n>4),'العناصر الأربعة مكتوبة بتفصيل كافٍ|All four parts have enough detail'],[words[2]>=all*.35,'«ما فعلته» هو أطول جزء تقريبًا|Your action takes the largest share'],[/[\d٠-٩]/.test(text[3]),'النتيجة فيها رقم أو تاريخ|The result includes a number or date'],[all>=120&&all<=300,'الطول بين 120 و300 كلمة|Length is between 120 and 300 words']]
 return metrics([['عدد الكلمات|Words',all],['زمن الإلقاء التقريبي|Approximate speaking time',(all/130).toFixed(1)+t(' دقيقة',' min')],['نقاط محققة|Checks met',checks.filter(c=>c[0]).length+' / 4']])+'<ul class="checks">'+checks.map(([ok,s])=>'<li class="'+(ok?'yes':'')+'">'+(ok?'✓ ':'○ ')+tr(s)+'</li>').join('')+'</ul><p class="hint">'+t('فحص شكلي للبنية، ولا يقيّم جودة المحتوى. الزمن محسوب على 130 كلمة في الدقيقة.','This checks structure, not content quality. Time assumes 130 words per minute.')+'</p>'+plain(parts.map((k,j)=>tr(k)+': '+(text[j]||'—')).join('\n\n'))+copy
 },{run:false})
 $('pick').onchange=()=>{state[key].pick=val('pick');tools.interview()}
}
tools.audit=()=>{
 const levels=['لم يُفحص|Not assessed','غير مطبق|Absent','جزئي|Partial','موثق|Documented','مختبر|Tested'],groups=window.hubChecks,hot=new Set(window.hubCritical)
 const markup=groups.map(([topic,...checks],i)=>'<details '+(i?'':'open')+'><summary>'+tr(topic)+' <span class="done" id="done'+i+'"></span></summary>'+checks.map((q,j)=>{
 const k='c'+i+j
 return '<div class="check-item">'+opts(k,q+'',levels.map((s,l)=>[String(l),tr(s)])).replace('<select',(hot.has(''+i+j)?'<em class="hot">'+t('أولوية عالية','High priority')+'</em>':'')+'<select')+fields(field(k+'e','الدليل|Evidence','','text'),field(k+'o','المسؤول|Owner','','text'),field(k+'d','الموعد|Due date','','date'))+'</div>'
 }).join('')+'</details>').join('')
 const count=groups.length*5
 tool('<p>'+t(count+' فحصًا داخليًا، وليست شهادة امتثال. الدرجة من البنود المفحوصة فقط. «موثق» و«مختبر» بلا دليل يُحسبان «جزئي».',count+' internal checks, not a compliance certificate. The score covers assessed items only. “Documented” and “Tested” without evidence count as partial.')+'</p>'+markup,()=>{
 const items=groups.flatMap(([,...qs],i)=>qs.map((q,j)=>{const k='c'+i+j;return {area:i,name:tr(q),level:+val(k),evidence:val(k+'e'),owner:val(k+'o'),due:val(k+'d'),critical:hot.has(''+i+j)}}))
 const r=core.audit(items,today())
 groups.forEach((_,i)=>{$('done'+i).textContent=items.filter(x=>x.area===i&&x.level).length+'/5'})
 if(!r.rated){output=[];return '<p class="hint">'+t('اختر حالة أول بند لبدء التقييم.','Set the status of the first check to begin.')+'</p>'}
 const steps=['','عيّن مسؤولًا وابدأ التطبيق|Assign an owner and implement','أكمل التطبيق ووثّقه|Complete and document it','اختبر عينة وسجل النتيجة|Test a sample and record it']
 const plan=r.plan.slice(0,9)
 return metrics([['البنود المفحوصة|Checks assessed',r.rated+' / '+count],['الدرجة|Score',r.score+'%'],['ادعاء بلا دليل|Claims without evidence',r.bare,r.bare?'bad':''],['متأخر عن الموعد|Overdue',r.overdue,r.overdue?'bad':'']])+
 bars(groups.map(([g],i)=>{const s=r.area(i);return [tr(g),s,s===null?'—':s+'%']}))+
 (plan.length?'<h3>'+t('خطة 30 / 60 / 90 يومًا','30 / 60 / 90 day plan')+'</h3><ol class="plan">'+plan.map((x,n)=>'<li><b>'+(Math.floor(n/3)+1)*30+t(' يومًا',' days')+'</b><span>'+esc(x.name)+(x.critical?' <em class="hot">'+t('أولوية عالية','High priority')+'</em>':'')+'<small>'+(x.bare?t('أرفق الدليل أو أعد التقييم','Add evidence or re-rate'):tr(steps[x.level]))+' · '+(x.owner?esc(x.owner):t('بدون مسؤول','No owner'))+(x.due?' · '+x.due+(x.overdue?' ⚠':''):'')+'</small></span></li>').join('')+'</ol>':'')+
 table(['المحور|Area','الفحص|Check','الحالة|Status','الدليل|Evidence','المسؤول|Owner','الموعد|Due date','ملاحظة|Note'],r.rows.map(x=>[tr(groups[x.area][0]),x.name,tr(levels[x.level]),x.evidence,x.owner,x.due,[x.bare&&t('بلا دليل','No evidence'),x.overdue&&t('متأخر','Overdue')].filter(Boolean).map((s,i)=>(i?'':'⚠ ')+s).join(' • ')||(x.level?'✓':'—')]))
 })
}
tools.maturity=()=>{
 const levels=['لم يُقيّم|Not rated','1 · حسب الشخص المسؤول|1 · Depends on the person','2 · خطوات متكررة غير مكتوبة|2 · Repeated but unwritten','3 · إجراء مكتوب ومطبق|3 · Written and followed','4 · يُقاس بمؤشرات|4 · Measured with indicators','5 · يُحسّن دوريًا من القياس|5 · Improved from measurement']
 const next=['','اكتب الخطوات الحالية وحدد مسؤولًا|Write current steps and name an owner','اعتمد إجراءً مكتوبًا ودرّب الفريق|Approve a written procedure and train the team','اختر مؤشرًا أو اثنين وراجعهما شهريًا|Pick one or two indicators and review monthly','استخدم نتائج القياس لتحسين الإجراء كل ربع|Use the results to improve the process each quarter','حافظ على المستوى وشارك الطريقة|Maintain the level and share the method']
 const groups=window.hubChecks.map(g=>g[0])
 tool(desc('تقييم سريع لكل محور. للفحص التفصيلي بالأدلة استخدم «سجل التدقيق».|A quick rating per area. Use “Audit register” for detailed checks with evidence.')+opts('goal','المستوى المستهدف|Target level',[3,4,5].map(n=>[String(n),tr(levels[n])]),'4')+fields(...groups.map((g,i)=>opts('m'+i,g,levels.map((s,l)=>[String(l),tr(s)])))),()=>{
 const goal=+val('goal'),r=groups.map((g,i)=>[tr(g),+val('m'+i)]),rated=r.filter(x=>x[1])
 if(!rated.length){output=[];return '<p class="hint">'+t('اختر مستوى محور واحد على الأقل.','Rate at least one area.')+'</p>'}
 return metrics([['المحاور المقيّمة|Areas rated',rated.length+' / '+groups.length],['متوسط المستوى|Average level',round(sum(rated.map(x=>x[1]))/rated.length)+' / 5'],['تحت المستهدف|Below target',rated.filter(x=>x[1]<goal).length]])+bars(r.map(([g,l])=>[g,l*20,l?l+' / 5':'—',goal*20]))+table(['المحور|Area','المستوى|Level','الفجوة|Gap','الخطوة التالية|Next step'],[...rated].sort((a,b)=>a[1]-b[1]).map(([g,l])=>[g,l,Math.max(0,goal-l),tr(next[l])]))
 })
}
tools.terms=()=>{
 const topics=[...new Set(window.hubTerms.map(r=>r[2]))],defs=window.hubDefinitions
 content.innerHTML=fields(field('find','ابحث بالعربي أو الإنجليزي|Search in Arabic or English','','search'),opts('topic','المجال|Topic',[['',t('كل المجالات','All topics')],...topics.map(x=>[x,x])]),opts('only','العرض|Show',[['',t('كل المصطلحات','All terms')],['def',t('المصطلحات المشروحة فقط','Defined terms only')]]))+'<div id="answer" aria-live="polite"></div>'
 function search(){
  const q=core.canon(val('find'))
  const rows=window.hubTerms.filter(r=>(!val('topic')||r[2]===val('topic'))&&(!val('only')||defs[r[1]])&&(!q||core.canon(r.join(' ')).includes(q))).sort((a,b)=>!!defs[b[1]]-!!defs[a[1]])
  $('answer').innerHTML=metrics([['المصطلحات|Terms',rows.length],['منها مشروح|With definitions',rows.filter(r=>defs[r[1]]).length]])+table(['العربية|Arabic','الإنجليزية|English','الشرح|Definition','المجال|Topic'],rows.map(r=>[r[0],r[1],defs[r[1]]?tr(defs[r[1]]):'',r[2]]));paint()
 }
 content.querySelector('.fields').oninput=search;search()
}
function show(){
 key=location.hash.slice(1)
 if(!Object.hasOwn(titles,key))key='home'
 state[key]??={};output=[]
 $('workspace').dataset.tool=key
 $('title').innerHTML=tr(titles[key])+(basis[key]?' <span class="tag '+basis[key]+'">'+tr(methods[basis[key]])+'</span>':'')
 menu.querySelector('select').value=key
 for(const b of menu.querySelectorAll('button')){b.classList.toggle('active',b.dataset.k===key);b.dataset.k===key?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')}
 tools[key]()
 const related={time:['overtime-variance',t('تحليل فروق الإضافي','Overtime variance')],data:['reconcile-monthly-headcount',t('مطابقة عدد الموظفين','Headcount reconciliation')],match:['shortlist-yield',t('فعالية القائمة المختصرة','Shortlist yield')],audit:['hr-request-backlog',t('طلبات الموارد البشرية المتأخرة','HR request backlog')]}[key]
 if(related)content.insertAdjacentHTML('beforeend','<p class="read"><a href="/'+lang+'/insights/'+related[0]+'.html" target="_blank" rel="noopener">'+t('مقال مرتبط · ','Related article · ')+related[1]+' ↗</a></p>')
}
menu.onclick=e=>{if(e.target.dataset.k)location.hash=e.target.dataset.k}
menu.onchange=e=>location.hash=e.target.value
addEventListener('hashchange',()=>{show();$('workspace').scrollIntoView({block:'start',behavior:'instant'})})
replace(example(),null)
if(location.hash==='#receive'&&window.opener){
 say(t('بانتظار الملف. الأرقام الظاهرة حاليًا تجريبية.','Waiting for the workbook. Values shown are examples.'));const from=opener
 const accept=e=>{
  if(e.source!==from||e.origin!==location.origin||e.data?.type!=='hub-file'||!(e.data.file instanceof File))return
  removeEventListener('message',accept);history.replaceState(null,'',location.pathname);window.opener=null;load(e.data.file)
 }
 addEventListener('message',accept);from.postMessage('hub-ready',location.origin)
}
})()
