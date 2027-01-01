(()=>{
'use strict'
const $=id=>document.getElementById(id),ar=document.documentElement.lang==='ar',lang=ar?'ar':'en',t=(a,b)=>ar?a:b
const tr=s=>s.split('|')[ar?0:1]||s.split('|')[0],trim=x=>String(x??'').trim(),esc=s=>String(s??'').replace(/[<>"'&]/g,x=>'&#'+x.charCodeAt(0)+';')
const fmt=x=>Number.isFinite(x)?x.toLocaleString('en-US',{maximumFractionDigits:2}):'—',sum=a=>a.reduce((s,x)=>s+x,0)
const id=r=>trim(r['Employee ID']).toUpperCase(),manager=r=>trim(r['Manager ID']).toUpperCase()
const cash='QAR',net='Net pay QAR',gross='Gross QAR',basic='Basic QAR',paid='Paid QAR'
const numeric=x=>typeof x==='number'&&Number.isFinite(x)
const schema={Employees:['Employee ID','Name','Company','Department','Job title','Manager ID',basic,gross,'Status'],Punches:['Employee ID','Date','In','Out'],'Payroll Run':['Employee ID',basic,'Allowances QAR','Overtime QAR','Absence cut QAR','Leave cut QAR','Other adjustments QAR',net,paid]}
const make=(k,rows)=>rows.map(r=>Object.fromEntries(schema[k].map((h,i)=>[h,r[i]])))
function example(){
 const Employees=make('Employees',[
 ['A1','Nora','Demo','HQ','Director','',14000,18000,'Active'],['A2','Ali','Demo','HR','HR Lead','A1',9300,12300,'Active'],['A3','Omar','Demo','HR','Coordinator','A2',5000,6300,'Active'],['A4','Reem','Demo','Sales','Manager','A1',8500,11200,'Active'],['A5','Ziad','Demo','Sales','Agent','A4',3800,5000,'Active'],['A6','Dana','Demo','Sales','Agent','A4',3500,4700,'Active']])
 return {Employees,Punches:make('Punches',[['A1','2026-12-01','07:30','15:30'],['A2','2026-12-01','07:54','16:20'],['A3','2026-12-01','07:35','']]),'Payroll Run':make('Payroll Run',Employees.map((r,i)=>[id(r),r[basic],r[gross]-r[basic],0,0,0,0,r[gross]+(i===2?50:0),r[gross]-(i===4?100:0)]))}
}
const groups=[
 ['عمليات الموظفين|HR operations','data','time','pay','letters'],
 ['تصميم المنظمة|Organisation design','structure','move','succession','budget','job'],
 ['التدقيق والتطوير|Audit & improvement','audit','maturity'],
 ['المسار المهني|Career lab','offers','match','interview'],
 ['المعرفة|Knowledge','terms']]
const titles={data:'جودة بيانات الموظفين|Employee data quality',time:'تحليل الحضور والبصمة|Attendance & clocks',pay:'مراجعة مسير الرواتب|Payroll checks',letters:'خطابات الموظفين|HR letters',structure:'سلامة الهيكل التنظيمي|Reporting lines',move:'محاكاة إعادة الهيكلة|Restructuring',succession:'تخطيط التعاقب|Succession planning',budget:'ميزانية القوى العاملة|Annual staffing budget',job:'إعداد الوصف الوظيفي|Job description',audit:'سجل التدقيق|Audit register',maturity:'تقييم نضج الإجراءات|Process maturity',offers:'مقارنة العروض|Compare offers',match:'مطابقة السيرة والوظيفة|CV keyword review',interview:'تدريب المقابلات|Interview practice',terms:'قاموس الموارد البشرية|HR glossary'}
const menu=$('modules'),content=$('content')
menu.innerHTML='<select aria-label="HR tools">'+groups.map(([name,...keys])=>'<optgroup label="'+tr(name)+'">'+keys.map(k=>'<option value="'+k+'">'+tr(titles[k])+'</option>').join('')+'</optgroup>').join('')+'</select>'+groups.map(([name,...keys])=>'<small>'+tr(name)+'</small>'+keys.map(k=>'<button data-k="'+k+'">'+tr(titles[k])+'</button>').join('')).join('')
let db=example(),file=null,state={},key='',people=[],active=[],pay=[],output=[],offset=0
const excel=()=>window.XLSX?Promise.resolve(window.XLSX):new Promise((ok,no)=>{const s=document.createElement('script');s.src='/assets/vendor/xlsx-0.18.5.full.min.js';s.onload=()=>ok(window.XLSX);s.onerror=no;document.head.append(s)})
async function save(sheets,name){
 try{const X=await excel(),wb=X.utils.book_new()
 for(const [sheet,rows] of Object.entries(sheets)){
  const ws=X.utils.aoa_to_sheet(rows);ws['!cols']=rows[0].map(()=>({wch:23}));X.utils.book_append_sheet(wb,ws,sheet)
 }
 X.writeFile(wb,name+'.xlsx')
 }catch{$('msg').textContent=t('تعذر تصدير الملف','Export failed')}
}
$('template').onclick=()=>save(Object.fromEntries(Object.entries(schema).map(([k,v])=>[k,[v]])),'HR-Hub')
$('report').onclick=()=>window.print()
addEventListener('beforeprint',()=>paint(true))
addEventListener('afterprint',()=>paint())
$('upload').onclick=()=>$('book').click()
$('book').onchange=e=>{const f=e.target.files[0];if(f&&(!Object.values(state).some(x=>Object.keys(x).length)||confirm(t('فتح الملف يمسح المدخلات المؤقتة في جميع الأدوات. متابعة؟','Opening this file resets all in-tab tool inputs. Continue?'))))load(f);e.target.value=''}
$('demo').onclick=()=>{if(confirm(t('الرجوع للمثال ومسح المدخلات الحالية؟','Clear inputs and return to demo?')))replace(example(),null)}
function replace(data,f){
 db=data;file=f;state={};$('msg').textContent=''
 people=db.Employees||[];active=people.filter(r=>!trim(r.Status)||trim(r.Status).toLowerCase()==='active');pay=db['Payroll Run']||[]
 $('src').textContent=(f?t('ملف محلي','Local workbook'):t('بيانات افتراضية','Example data'))+' · '+active.length+t(' موظف نشط',' active staff')
 show()
}
async function load(f){
 $('upload').disabled=true;$('msg').textContent=t('جارٍ التحقق من الملف…','Checking workbook…')
 let worker
 try{
  worker=new Worker('/assets/js/hub-reader.js')
  const buf=await f.arrayBuffer()
  const data=await new Promise((ok,no)=>{worker.onmessage=e=>e.data.result?ok(e.data.result):no();worker.onerror=no;worker.postMessage(buf,[buf])})
  replace(data,f)
 }catch{$('msg').textContent=t('تعذر فتح الملف. راجع القالب والصفوف.','Could not load. Check template and rows.')}
 finally{worker?.terminate();$('upload').disabled=false}
}
function launch(org){
 const path='/'+lang+'/projects/'+(org?'org-chart':'workforce-lab')+'.html'
 if(!file)return window.open(path,'_blank','noopener')
 if(!org&&!db.toolkit)return $('msg').textContent=t('لوحة القوى العاملة تتطلب ملف HR Toolkit.','The dashboard requires HR Toolkit.')
 if(org&&(!active.length||badIDs()))return $('msg').textContent=t('راجع الأسماء والأرقام قبل النقل.','Check staff names and IDs first.')
 if(!confirm(org?t('نقل بيانات الهيكل دون الرواتب إلى تبويب جديد؟','Copy reporting lines without pay into a new tab?'):t('افتح الملف الكامل في لوحة القوى العاملة في تبويب جديد؟','Open the entire workbook in a new dashboard tab?')))return
 const dest=window.open(path+(org?'#selection':'#receive'),'_blank')
 if(!dest)return $('msg').textContent=t('اسمح بفتح تبويب جديد','Allow a new tab')
 const data=org?{type:'org-data',rows:active.map(r=>({id:id(r),name:trim(r.Name),co:trim(r.Company),dept:trim(r.Department),job:trim(r['Job title']),manager:Object.hasOwn(r,'Manager ID')?manager(r):null}))}:{type:'hub-file',file}
 function send(e){
  if(e.source!==dest||e.origin!==location.origin||e.data!==(org?'org-ready':'hub-ready'))return
  removeEventListener('message',send)
  if(!dest.closed&&dest.location.pathname===path)dest.postMessage(data,location.origin)
 }
 addEventListener('message',send);setTimeout(()=>removeEventListener('message',send),20000)
}
$('org').onclick=()=>launch(true);$('dashboard').onclick=()=>launch(false)
const badIDs=()=>new Set(people.map(id)).size!==people.length||people.some(r=>!id(r)||!trim(r.Name))
const desc=s=>'<p>'+tr(s)+'</p>',warn=s=>'<p class="warn">'+tr(s)+'</p>'
const metrics=items=>'<div class="metrics">'+items.map(([k,v])=>'<div>'+tr(k)+'<b>'+esc(typeof v==='number'?fmt(v):v)+'</b></div>').join('')+'</div>'
const field=(k,name,v='',type='number',extra='')=>'<label>'+tr(name)+'<input id="'+k+'" type="'+type+'" value="'+esc(v)+'" '+(type==='number'?'required min="0" '+(extra.includes('step=')?'':'step="any" '):'')+extra+'></label>'
const area=(k,name,v='')=>'<label>'+tr(name)+'<textarea id="'+k+'">'+esc(v)+'</textarea></label>'
const opts=(k,name,items)=>'<label>'+tr(name)+'<select id="'+k+'">'+items.map(([v,label])=>'<option value="'+esc(v)+'">'+esc(label)+'</option>').join('')+'</select></label>'
const staff=(k,title,none=false)=>opts(k,title,[...(none?[['',t('بدون','None')]]:[]),...active.map(r=>[id(r),id(r)+' · '+r.Name])])
const num=k=>$(k).valueAsNumber,val=k=>trim($(k).value)
const fields=(...items)=>'<div class="fields">'+items.join('')+'</div>'
const plain=s=>'<div class="output">'+esc(s)+'</div>'
function table(cols,rows){
 if(!rows.length)return warn('لا توجد سجلات مطابقة|No matching rows')
 output=[cols.map(tr),...rows];offset=0
 return '<div id="table"></div><div class="row"><button type="button" id="download">'+t('تصدير الكل','Export all')+' · Excel</button><button id="prev" type="button">‹</button><span id="pos"></span><button id="next" type="button">›</button></div>'
}
function paint(printing=false){
 if(!$('table'))return
 const row=(a,h)=>'<tr>'+a.map(v=>'<'+h+'>'+esc(typeof v==='number'?fmt(v):v)+'</'+h+'>').join('')+'</tr>'
 $('table').innerHTML='<div class="scroll"><table><thead>'+row(output[0],'th')+'</thead><tbody>'+(printing?output.slice(1):output.slice(offset+1,offset+51)).map(r=>row(r,'td')).join('')+'</tbody></table></div>'
 $('pos').textContent=(offset+1)+'–'+Math.min(output.length-1,offset+50)+' / '+(output.length-1)
 $('prev').disabled=!offset;$('next').disabled=offset+51>=output.length
 $('prev').onclick=()=>{offset-=50;paint()};$('next').onclick=()=>{offset+=50;paint()}
 $('download').onclick=()=>save({Results:output},'HR-'+key)
}
function tool(html,fn,run=true){
 content.innerHTML='<form id="task">'+html+'<button class="go">'+t('عرض النتيجة','Show result')+'</button></form><div id="answer" aria-live="polite"></div>'
 const form=$('task')
 for(const el of form.querySelectorAll('[id]'))if(Object.hasOwn(state[key],el.id))el.value=state[key][el.id]
 const calc=()=>{try{$('answer').innerHTML=fn();paint()}catch(e){$('answer').textContent=e.message}}
 form.oninput=e=>{state[key][e.target.id]=e.target.value;$('answer').replaceChildren()}
 form.onsubmit=e=>{e.preventDefault();calc()}
 if(run&&form.checkValidity())calc()
}
function duplicates(a){
 const seen=new Set(),dups=new Set()
 for(const v of a){if(seen.has(v))dups.add(v);seen.add(v)}
 return dups
}
const tools={}
tools.data=()=>{
 const dup=duplicates(people.map(id)),clean=[],headers=schema.Employees.filter(k=>k!=='Manager ID'||people.some(r=>Object.hasOwn(r,k)))
 let flagged=0
 const result=people.map(r=>{
  const issues=[]
  if(!id(r)||dup.has(id(r)))issues.push(t('رقم ناقص أو مكرر','Missing or duplicate ID'))
  for(const k of ['Name','Company','Department','Job title'])if(!trim(r[k]))issues.push(k)
  if(!numeric(r[basic])||!numeric(r[gross])||r[basic]<0||r[gross]<r[basic])issues.push(t('تحقق من الراتب','Check pay'))
  if(issues.length)flagged++
  clean.push(headers.map(k=>typeof r[k]==='string'?trim(r[k]).replace(/\s+/g,' '):r[k]??''))
  return [r.row,id(r),trim(r.Name),issues.join(' • ')||'✓']
 })
 content.innerHTML=desc('النسخة المنظفة تزيل المسافات الزائدة من أعمدة القالب فقط. لا تحذف المكررات. الحالة الفارغة تُعامل كنشطة.|Clean export trims template columns only and retains duplicates. Blank status counts as active.')+metrics([['السجلات|Rows',people.length],['للمراجعة|Review',flagged],['أرقام مكررة|Duplicate IDs',dup.size]])+(people.length?'<button id="clean">'+t('تنزيل أعمدة الموظفين المنظفة','Download cleaned employee columns')+'</button>':'')+table(['الصف|Row','ID','الاسم|Name','المراجعة|Review'],result)
 if($('clean'))$('clean').onclick=()=>save({Employees:[headers,...clean]},'Employees-trimmed')
 paint()
}
const clock=v=>numeric(v)&&v>=0&&v<1?Math.round(v*1440):/^([01]?\d|2[0-3]):[0-5]\d$/.test(trim(v))?Number(v.split(':')[0])*60+Number(v.split(':')[1]):NaN
const date=v=>numeric(v)&&v>0&&v<2958466?new Date(Math.round(v-25569)*86400000).toISOString().slice(0,10):/^\d{4}-\d\d-\d\d$/.test(trim(v))&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v?v:''
tools.time=()=>tool(desc('ورقة Punches لها الأولوية. تاريخ YYYY-MM-DD ووقت HH:MM. السماح يُخصم من التأخير. الزمن بعد الوردية للمراجعة فقط. تُستبعد الفترات الأطول من 18 ساعة للمراجعة. ملخص Attendance يُقرأ كما هو.|Punches takes priority. Use YYYY-MM-DD and HH:MM. Grace reduces late minutes. Extra time is for review. Intervals over 18 hours are excluded for review. Attendance summaries are read as recorded.')+fields(field('start','بداية|Start','07:30','time','required'),field('end','نهاية|End','15:30','time','required'),field('grace','سماح بالدقائق|Grace minutes',10,'number','max="120"')),()=>{
 const s=clock(val('start')),end=clock(val('end')),grace=num('grace')
 if(s===end)return warn('راجع وقت الوردية|Check shift times')
 const raw=db.Punches?.length,records=raw?db.Punches:db.Attendance||[],dups=duplicates(records.map(r=>id(r)+'/'+date(r.Date)))
 let late=0,extra=0,issues=0
 const results=records.map(r=>{
  const d=date(r.Date),a=clock(r.In),b=clock(r.Out),night=end<s
  let x,y
  if(raw){
   const entry=night&&a<s-720?a+1440:a,exit=night&&b<s?b+1440:b
   if(exit>entry&&exit-entry<1440&&exit-entry<=1080){x=Math.max(0,entry-s-grace);y=Math.max(0,exit-end-(night?1440:0))}
  }else{
   x=r['Late minutes']??0
   y=60*sum(['Daytime overtime h','Night overtime h','Rest-day hours'].map(k=>r[k]??0))
  }
  if(!d||!id(r)||!numeric(x)||!numeric(y)||x<0||y<0||dups.has(id(r)+'/'+d)){issues++;return [id(r),d,'—','—',t('مكرر أو بيانات غير صالحة','Duplicate or invalid')]}
  late+=x;extra+=y;return [id(r),d,x,y,'✓']
 })
 return desc(raw?'المصدر · Punches|Source · Punches':'المصدر · Attendance|Source · Attendance')+metrics([['تأخير بالدقائق|Late min',late],['وقت إضافي بالساعات|Extra hours',extra/60],['مستبعد|Excluded',issues]])+table(['ID','التاريخ|Date','تأخير د|Late min','إضافي د|Extra min','الحالة|Status'],results)
})
tools.pay=()=>{
 const dup=duplicates(pay.map(id)),known=new Set(people.map(id)),keys=schema['Payroll Run'].slice(1,8)
 let count=0,total=0,amount=0
 const result=pay.map(r=>{
  const errors=[]
  if(!id(r))errors.push(t('رقم مفقود','Missing ID'))
  if(dup.has(id(r)))errors.push(t('مكرر','Duplicate'))
  if(people.length&&!known.has(id(r)))errors.push(t('رقم غير موجود','Unknown ID'))
  const ok=keys.every(k=>numeric(r[k]))
  const [a,b,c,d,e,f,n]=keys.map(k=>r[k]),calc=ok?Math.round((a+b+c-d-e+f)*100)/100:null
  if(!ok)errors.push(t('بنود ناقصة','Missing components'))
  else if(Math.abs(n-calc)>.005)errors.push(t('الصافي غير مطابق','Net mismatch'))
  const gap=numeric(n)&&numeric(r[paid])?Math.round((r[paid]-n)*100)/100:null
  if(gap!==0)errors.push(gap===null?t('الدفع غير مسجل','No payment'):t('فرق سداد','Payment gap'))
  if(n<0||r[paid]<0)errors.push(t('قيمة سالبة','Negative'))
  if(errors.length)count++
  if(id(r)&&!dup.has(id(r))&&gap!==null){total+=Math.abs(gap);amount++}
  return [id(r),calc??'—',n,r[paid],gap??'—',errors.join(' • ')||'✓']
 })
 content.innerHTML=desc('ملف لشهر واحد. استخدم صفرًا للبنود غير المطبقة. فرق السداد = المدفوع ناقص الصافي. يُستبعد التكرار والناقص من مجموع الفروق.|One month per file. Enter zero for unused items. Gap = paid minus net. Duplicate IDs and incomplete payment pairs excluded from totals.')+metrics([['للمراجعة|Review',count],['دفعات مقارنة|Pairs checked',amount],['مجموع الفروق المطلقة|Absolute gaps · QAR',total]])+table(['ID','المحسوب|Calculated','الصافي|Net','المدفوع|Paid','الفرق|Gap','المراجعة|Review'],result);paint()
}
const roster=()=>active.length&&!badIDs()
const need='راجع الأسماء والأرقام وحالة الموظفين أولًا|Check names, IDs and active status first'
tools.structure=()=>tool(desc('الحد الأعلى للمراجعة تحدده حسب طبيعة الفريق. المدير خارج الملف يظهر كارتباط غير متحقق.|Set a review limit for your team. Managers outside the active roster are unverified.')+field('span','حد المرؤوسين المباشرين|Direct report limit',8,'number','min="1"'),()=>{
 if(!roster())return warn(need)
 if(!Object.hasOwn(active[0],'Manager ID')||active.every(r=>!manager(r)))return warn('أضف Manager ID في ورقة Employees. لا نستنتج التبعية من المسمى.|Add Manager ID to Employees. Titles do not determine reporting lines.')
 const map=new Map(active.map(r=>[id(r),manager(r)])),counts=new Map(),memo=new Map([['',0]])
 let gaps=0,cycles=0
 for(const [a,b] of map)if(map.has(b))counts.set(b,(counts.get(b)||0)+1)
 const rows=active.map(r=>{
  let x=id(r);const chain=new Set()
  while(map.has(x)&&!chain.has(x)&&!memo.has(x)){chain.add(x);x=map.get(x)}
  let depth=memo.has(x)?memo.get(x):chain.has(x)?-1:-2
  for(const entry of [...chain].reverse()){if(depth>=0)depth++;memo.set(entry,depth)}
  if(depth===-1)cycles++;if(depth===-2)gaps++
  const n=counts.get(id(r))||0
  return [id(r),manager(r),depth<0?'—':depth,n,depth===-1?t('يتصل بحلقة','Cycle in path'):depth===-2?t('مدير غير موجود','Broken path'):n>num('span')?t('راجع العدد','Review span'):'✓']
 })
 return metrics([['مديرون|Managers',counts.size],['مسارات ناقصة|Broken paths',gaps],['مسارات دائرية|Cyclic paths',cycles]])+table(['ID','المدير|Manager','المستوى|Level','مرؤوسون|Reports','المراجعة|Review'],rows)
})
const costStats=()=>active.every(r=>numeric(r[gross])&&r[gross]>=0)?sum(active.map(r=>r[gross])):null
tools.move=()=>{
 if(!roster())return content.innerHTML=warn(need)
 tool(desc('محاكاة نقل موظف بين قسمين. التكلفة تخص الراتب الإجمالي فقط، ولا يتغير الملف الأصلي.|Preview a department transfer using gross pay. The workbook is unchanged.')+fields(staff('who','الموظف|Employee'),field('to','القسم المستهدف|Target department','','text','required'),field('raise','تعديل شهري (+ أو −)|Monthly change (+ or −)',0,'number',''),field('once','تكلفة نقل مرة واحدة|One-off cost',0)),()=>{
 const r=active.find(x=>id(x)===val('who')),dest=val('to'),base=costStats(),delta=num('raise')
 if(base===null||!trim(r.Department)||!dest||dest===trim(r.Department)||r[gross]+delta<0)return warn('راجع القسم والراتب والتعديل|Check department, pay and adjustment')
 return metrics([['قبل شهريًا|Monthly before',base],['بعد شهريًا|Monthly after',base+delta],['فرق أول سنة|Year one change',delta*12+num('once')]])+table(['القسم|Department','قبل|Before','بعد|After','قبل QAR|Old QAR','بعد QAR|New QAR'],[trim(r.Department),dest].map((d,i)=>{
 const group=active.filter(x=>trim(x.Department)===d),old=sum(group.map(x=>x[gross]))
 return [d,group.length,group.length+(i?1:-1),old,old+(i?r[gross]+delta:-r[gross])]
 }))
 },false)
 $('raise').min='-1000000000'
}
tools.budget=()=>tool(desc('بالريال القطري. الزيادة للموظفين الحاليين من أول السنة. التعيينات الجديدة تبدأ في الشهر المحدد.|QAR. Raises apply to existing staff from January. New hires start in the selected month.')+fields(field('increase','زيادة %|Raise %',5),field('hires','عدد التعيينات|New hires',2,'number','step="1"'),field('rate','راتب التعيين|Monthly pay per hire',5000),field('month','شهر البداية|Start month',4,'number','max="12" step="1"'),field('extra','تكاليف سنوية أخرى|Other annual costs',0)),()=>{
 const base=costStats()
 if(!roster()||base===null||num('month')<1||!Number.isInteger(num('hires'))||!Number.isInteger(num('month')))return warn('راجع الراتب الإجمالي والأعداد والشهر|Check gross salaries, headcount and month')
 const rows=Array.from({length:12},(_,i)=>{
 const add=i+1>=num('month')?num('hires'):0,current=base*(1+num('increase')/100),newPay=add*num('rate')
 return [i+1,active.length+add,current,newPay,current+newPay]
 })
 const total=sum(rows.map(r=>r[4]))+num('extra')
 return metrics([['الحالي سنويًا|Current annual',base*12],['المقترح مع الإضافات|Proposed incl. extras',total],['الفرق|Change',total-base*12]])+table(['شهر|Month','عدد|Staff','الحاليون|Existing','الجدد|Hires','إجمالي الرواتب|Total pay'],rows)
})
tools.succession=()=>{
 if(!roster())return content.innerHTML=warn(need)
 const listed=state[key].list??=[]
 tool(desc('اختر بديلًا بناء على أدلة موثقة. التقدير يدوي. حفظ نفس المنصب يحدّث سجله في الجلسة.|Choose a backup using documented evidence. Readiness is user-entered. Resubmitting a role updates the session register.')+fields(staff('owner','شاغل الدور|Incumbent'),staff('backup','البديل|Backup',true),opts('ready','الجاهزية|Readiness',['الآن|Now','خلال سنة|Within a year','أكثر من سنة|Over a year'].map(x=>[tr(x),tr(x)])))+area('development','خطوة التطوير أو التغطية|Development or coverage action'),()=>{
 if(val('owner')===val('backup'))return warn('اختر شخصًا آخر|Choose a different person')
 const item=[val('owner'),active.find(r=>id(r)===val('owner'))['Job title'],val('backup')||'—',val('backup')?val('ready'):t('بدون بديل','No cover'),val('development')]
 const i=listed.findIndex(x=>x[0]===item[0]);if(i<0)listed.push(item);else listed[i]=item
 return register()
 },false)
 function register(){return table(['شاغل الدور|Incumbent','الدور|Role','البديل|Backup','الجاهزية|Readiness','الإجراء|Action'],listed)}
 if(listed.length){$('answer').innerHTML=register();paint()}
}
tools.letters=()=>{
 if(!roster())return content.innerHTML=warn(need)
 tool(desc('مسودة للمراجعة قبل الاعتماد. لا يُدرج الراتب إلا باختيار خطاب الراتب.|Review before approval. Pay is included only in the salary version.')+fields(staff('person','الموظف|Employee'),opts('kind','نوع الخطاب|Letter',[['work',t('إثبات عمل','Employment')],['pay',t('تعريف بالراتب','Salary')]]),field('recipient','الجهة|Recipient',t('من يهمه الأمر','To whom it may concern'),'text','required')),()=>{
 const r=active.find(x=>id(x)===val('person')),salary=val('kind')==='pay'
 if(!r.Company||!r['Job title']||salary&&!numeric(r[gross]))return warn('بيانات غير مكتملة|Incomplete record')
 return plain(t('مسودة · '+val('recipient')+'\nتفيد '+r.Company+' بأن '+r.Name+' يعمل لدينا بوظيفة '+r['Job title']+'.'+(salary?' ويبلغ الراتب الإجمالي الشهري '+fmt(r[gross])+' ريال قطري.':'')+'\nالموارد البشرية · التوقيع __________','Draft · '+val('recipient')+'\nThis confirms that '+r.Name+' is employed by '+r.Company+' as '+r['Job title']+'.'+(salary?' Monthly gross pay is QAR '+fmt(r[gross])+'.':'')+'\nHuman Resources · Signature __________'))
 },false)
}
tools.job=()=>tool(desc('أدخل مسؤولية أو نتيجة في كل سطر.|Use one line per responsibility or outcome.')+fields(field('role','الوظيفة|Role','','text','required'),field('reports','يرفع تقاريره إلى|Reports to','','text','required'))+area('purpose','الغرض من الوظيفة|Purpose')+area('duties','المسؤوليات|Responsibilities')+area('goals','مؤشرات النجاح|Success measures')+area('skills','المتطلبات|Requirements'),()=>{
 const lines=k=>val(k).split('\n').filter(Boolean).map(x=>'• '+x).join('\n')
 return plain(val('role')+'\n'+t('المدير المباشر · ','Reports to · ')+val('reports')+'\n\n'+val('purpose')+'\n\n'+t('المسؤوليات','Responsibilities')+'\n'+lines('duties')+'\n\n'+t('مؤشرات النجاح','Success measures')+'\n'+lines('goals')+'\n\n'+t('المتطلبات','Requirements')+'\n'+lines('skills'))
},false)
tools.offers=()=>tool(desc('استخدم نفس العملة. المزايا السنوية تُقدر بالقيمة التي تتوقع الاستفادة منها.|Use one currency. Value annual benefits at their expected value to you.')+['A','B'].map(k=>'<h3>'+k+'</h3>'+fields(field('salary'+k,'شهري ثابت|Fixed monthly',0),field('bonus'+k,'مكافأة سنوية متوقعة|Expected yearly bonus',0),field('benefit'+k,'مزايا سنوية|Annual benefits',0),field('cost'+k,'تكاليف شهرية عليك|Personal monthly costs',0))).join(''),()=>{
 const [a,b]=['A','B'].map(k=>12*(num('salary'+k)-num('cost'+k))+num('bonus'+k)+num('benefit'+k))
 return metrics([['A',a],['B',b],['B − A',b-a]])+desc('قيم سنوية تقديرية قبل الضرائب. قارن ساعات العمل والاستقرار منفصلًا.|Annual estimates before taxes. Consider hours and stability separately.')
},false)
tools.match=()=>tool(desc('مراجعة كلمات حرفية فقط. لا تتنبأ بقبول الطلب. أضف ما تستطيع إثباته فقط.|Literal keyword coverage only. This does not predict selection. Include only skills you can demonstrate.')+area('cv','نص السيرة|CV text')+area('vacancy','نص الإعلان|Job advertisement')+field('important','مصطلحات مطلوبة مفصولة بفواصل (اختياري)|Required terms, comma separated (optional)','','text'),()=>{
 const norm=s=>s.toLowerCase().replace(/[\u064b-\u065f]/g,'').replace(/[^\p{L}\p{N}+#]+/gu,' ').trim()
 const cv=' '+norm(val('cv'))+' ',job=norm(val('vacancy'))
 const candidates=val('important')?val('important').split(/[,،]/).map(norm):job.split(' ').filter(k=>k.length>3&&!['with','this','that','from','will','have','على','القدرة','العمل','التي','الوظيفة'].includes(k))
 const terms=[...new Set(candidates.filter(Boolean))],found=terms.filter(k=>cv.includes(' '+k+' '))
 if(!terms.length||!cv.trim())return warn('أضف السيرة ومتطلبات الوظيفة|Enter CV and role requirements')
 return metrics([['تغطية الكلمات|Keyword coverage',Math.round(100*found.length/terms.length)+'%']])+table(['مصطلح|Term','في السيرة|In CV'],terms.map(k=>[k,found.includes(k)?'✓':'—']))
},false)
tools.interview=()=>{
 const questions=['كيف تحققت من خطأ في الرواتب؟|How did you verify a payroll discrepancy?','صف موقفًا أصلحت فيه خلافًا بين فريقين.|Describe a conflict you helped two teams resolve.','متى عملت تحت موعد ضيق؟|Tell me about a tight deadline.','كيف قست أثر تغيير في إجراءات العمل؟|How did you measure a process change?','صف قرارًا غيرته بعد مراجعة البيانات.|Describe a decision you revised after checking the data.']
 const i=state[key].index||0,parts=['الموقف|Situation','المطلوب|Task','ما فعلته|Action','النتيجة والدليل|Result and evidence']
 tool('<h3>'+tr(questions[i])+'</h3>'+parts.map((k,j)=>area('story'+i+j,k)).join(''),()=>{
 const rows=parts.map((k,j)=>[tr(k),val('story'+i+j)])
 return metrics([['اكتمال عناصر الإجابة|STAR elements',rows.filter(r=>r[1]).length+' / 4']])+plain(rows.map(([k,v])=>k+' · '+(v||'—')).join('\n'))
 },false)
 content.insertAdjacentHTML('beforeend','<button id="another">'+t('السؤال التالي','Next question')+'</button>')
 $('another').onclick=()=>{state[key].index=(i+1)%questions.length;tools.interview()}
}
tools.audit=tools.maturity=()=>{
 const audit=key==='audit'
 const levels=['لم يُفحص|Not assessed','غير مطبق|Absent','جزئي|Partial','موثق|Documented','مختبر|Tested']
 const groups=window.hubChecks
 const markup=groups.map(([topic,...checks],i)=>'<details '+(i?'':'open')+'><summary>'+tr(topic)+'</summary>'+checks.map((q,j)=>{
 const k='c'+i+j
 return opts(k,q,levels.map((s,l)=>[l,tr(s)]))+(audit?fields(field(k+'e','الدليل|Evidence','','text'),field(k+'o','المسؤول|Owner','','text'),field(k+'d','الموعد|Due','','date')):'')
 }).join('')+'</details>').join('')
 tool(desc('٤٠ فحصًا داخليًا. تُستبعد البنود غير المفحوصة من الدرجة. من صفر لغير المطبق إلى ٣ للمختبر. الخطة ترتب الفجوات حسب الدرجة ولا تمنح شهادة امتثال.|40 internal checks. Unassessed items are excluded. Scores run from 0 for absent to 3 for tested. Priorities reflect self-ratings, not certification.')+markup,()=>{
 const all=[],summary=[]
 for(const [i,[g,...questions]] of groups.entries()){
  let points=0,n=0
  questions.forEach((q,j)=>{
   const k='c'+i+j,x=+val(k)
   if(x){n++;points+=x-1}
   all.push([x,tr(g),tr(q),tr(levels[x]),...(audit?[val(k+'e'),val(k+'o'),val(k+'d')]:[])])
  })
  summary.push([g,n?Math.round(points*100/(n*3))+'% · '+n+'/5':'—'])
 }
 const rated=all.filter(r=>r[0]),todo=all.filter(r=>r[0]<4).sort((a,b)=>a[0]-b[0])
 const plan=todo.slice(0,3).map((r,i)=>((i+1)*30)+t(' يومًا · ',' days · ')+r[2]+' — '+tr(['اجمع الدليل|Gather evidence','عيّن مسؤولًا وابدأ التطبيق|Assign ownership and implement','أكمل التطبيق|Close implementation gaps','اختبر عينة|Test a sample'][r[0]])).join('\n')
 return metrics([['التغطية|Coverage',rated.length+'/40'],['التقييم الذاتي|Self-rating',rated.length?Math.round(sum(rated.map(r=>r[0]-1))*100/(rated.length*3))+'%':'—'],...summary])+plain(plan)+table(['المحور|Area','الفحص|Check','الحالة|Status',...(audit?['الدليل|Evidence','المسؤول|Owner','الموعد|Due']:[])],all.map(r=>r.slice(1)))
 },false)
}
tools.terms=()=>{
 content.innerHTML=field('find','ابحث بالعربي أو الإنجليزي|Search in either language','','search')+'<div id="answer"></div>'
 function search(){
  const rows=window.hubTerms.filter(r=>r.join(' ').toLowerCase().includes(val('find').toLowerCase()))
  $('answer').innerHTML=metrics([['المصطلحات|Terms',rows.length]])+table(['العربية|Arabic','الإنجليزية|English','المجال|Topic'],rows);paint()
 }
 $('find').oninput=search;search()
}
function show(){
 key=location.hash.slice(1)
 if(!Object.hasOwn(titles,key))key='data'
 state[key]??={}
 $('title').textContent=tr(titles[key])
 menu.querySelector('select').value=key
 for(const b of menu.querySelectorAll('button'))b.classList.toggle('active',b.dataset.k===key)
 tools[key]()
 const related={time:['overtime-variance',t('تحليل فروق الإضافي','Overtime variance')],data:['reconcile-monthly-headcount',t('مطابقة عدد الموظفين','Headcount reconciliation')],match:['shortlist-yield',t('فعالية القائمة المختصرة','Shortlist yield')],audit:['hr-request-backlog',t('طلبات الموارد البشرية المتأخرة','HR request backlog')]}[key]
 if(related)content.insertAdjacentHTML('beforeend','<p class="read"><a href="/'+lang+'/insights/'+related[0]+'.html" target="_blank" rel="noopener">'+t('مقال مرتبط · ','Related article · ')+related[1]+' ↗</a></p>')
}
menu.onclick=e=>{if(e.target.dataset.k)location.hash=e.target.dataset.k}
menu.onchange=e=>location.hash=e.target.value
addEventListener('hashchange',()=>{show();$('workspace').scrollIntoView({block:'start',behavior:'instant'})})
replace(db,null)
if(location.hash==='#receive'&&window.opener){
 $('msg').textContent=t('بانتظار الملف. الأرقام الظاهرة حاليًا تجريبية.','Waiting for workbook. Values shown are examples.');const from=opener
 const accept=e=>{
  if(e.source!==from||e.origin!==location.origin||e.data?.type!=='hub-file'||!(e.data.file instanceof File))return
  removeEventListener('message',accept);history.replaceState(null,'',location.pathname);window.opener=null;load(e.data.file)
 }
 addEventListener('message',accept);from.postMessage('hub-ready',location.origin)
}
})()
