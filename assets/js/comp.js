(()=>{
'use strict'
const root=document.getElementById('comp-root'),C=window.CompCore
if(!root||!C)return
const ar=document.documentElement.lang==='ar',t=(en,arabic)=>ar?arabic:en
const dash=!!document.getElementById('workforce')
const $=id=>document.getElementById('cp-'+id)
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const fmt=x=>x.toLocaleString('en-US',{maximumFractionDigits:2})
const cash=x=>fmt(x/100),pct=x=>x==null?'—':fmt(x)+'%'
const button=(id,text)=>'<button type="button" id="cp-'+id+'">'+text+'</button>'
const field=(id,name,val,min=0,max=100,step=.01)=>'<label>'+name+'<input required type="number" id="cp-'+id+'" value="'+val+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>'
const select=(id,name)=>'<label>'+name+'<select id="cp-'+id+'"></select></label>'
const panel=(title,content)=>'<details><summary>'+title+'</summary>'+content+'</details>'
const grid=content=>'<div class="cp-grid">'+content+'</div>'
const table=(head,rows)=>'<div class="cp-scroll" tabindex="0"><table><thead><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const job=t('Job title','المسمى الوظيفي'),company=t('Company','الشركة'),dept=t('Department','الإدارة'),grade=t('Grade','الدرجة'),source=t('Source / date','المصدر والتاريخ')
const modes={shared:t('Transferred scenario · analysis only','سيناريو منقول · للتحليل فقط'),scale:t('Salary model snapshot','نسخة من مجموعات نظام الرواتب'),demo:t('Fictional dashboard data','بيانات لوحة القوى العاملة الافتراضية'),dashboard:t('Dashboard · active employees','لوحة القوى العاملة · الموظفون النشطون'),excel:t('Excel import','استيراد Excel'),example:t('Fictional comparison · 12 employees','مثال افتراضي · 12 موظفًا')}
const inputs=grid(field('raise',t('General raise %','زيادة عامة ٪'),5)+field('promo',t('Promotion raise %','زيادة الترقية ٪'),12)+field('months',t('Months funded','أشهر الميزانية'),12,1,12,1)+field('budget',t('Budget QAR · 0 = unset','الميزانية بالريال · صفر لإلغائها'),0,0,1e12)+field('threshold',t('Review threshold %','عتبة المراجعة ٪'),10))
const marketFields=['P25','P50','P75'].map(k=>field(k,k,'',.01,1000000)).join('')
root.innerHTML='<div class="cp-control"><div class="cp-actions">'+button('sync',dash?t('Load dashboard selection','قراءة اختيار لوحة القوى العاملة'):t('Load salary groups','قراءة مجموعات الرواتب'))+
 button('example',t('Try example','تجربة افتراضية'))+button('template',t('Excel template','قالب Excel'))+
 '<label class="cp-file">'+t('Import Excel','استيراد Excel')+'<input id="cp-file" type="file" accept=".xlsx"></label></div>'+
 '<p>'+t('Use the template or HR Toolkit. Import replaces this analysis only. Use coded IDs. Transfer opens a copy of the filtered analysis in a new tab without changing the original records. No automatic saving. Download the scenario before leaving.','استخدم القالب أو ملف HR Toolkit. الاستيراد يستبدل هذا التحليل فقط. استخدم رموزًا بدل الأسماء. النقل يفتح نسخة من التحليل المصفّى في تبويب جديد دون تعديل السجلات الأصلية. نزّل السيناريو قبل المغادرة، فلا يوجد حفظ تلقائي.')+'</p>'+
 '<p id="cp-notice" role="status"></p><p id="cp-error" role="alert"></p>'+
 grid(select('company',company)+select('dept',dept))+
 panel(t('01 · Map jobs and promotions','01 · ربط الوظائف بالدرجات والترقيات'),'<p>'+t('Choose one employee or apply a grade to a job in the filtered group. Promotions replace the general raise.','اختر موظفًا أو طبّق الدرجة على مسمى داخل النطاق المحدد. تحل زيادة الترقية محل الزيادة العامة.')+'</p>'+grid(select('job',job)+select('person',t('Employee ID / group','رمز الموظف أو المجموعة'))+select('grade',grade)+select('to',t('Promote to','الترقية إلى')))+button('apply',t('Apply assignment','تطبيق التعيين')))+
 panel(t('02 · External market benchmarks','02 · مؤشرات السوق الخارجية'),'<p>'+t('Monthly basic QAR for this title across all companies. Use one comparable survey and period. Enter all three percentiles in order.','الأساسي الشهري بالريال لهذا المسمى في كل الشركات. استخدم مسحًا واحدًا وفترة موحدة. أدخل المئينات الثلاثة بالترتيب.')+'</p>'+grid(select('marketJob',job)+marketFields+'<label>'+source+'<input id="cp-source" maxlength="110"></label>')+button('save',t('Save benchmark','تطبيق المرجع'))+button('delete',t('Remove benchmark','حذف المرجع')))+
 '<div id="cp-policy"><h3>'+t('Raise and promotion budget','ميزانية الزيادات والترقيات')+'</h3>'+inputs+
 panel(t('Salary bands · illustrative until calibrated','نطاقات الرواتب · افتراضية حتى المعايرة'),grid(field('base',t('G1 midpoint','منتصف G1'),3500,100,100000)+field('growth',t('Progression %','تدرج المنتصف ٪'),25,1,60,.1)+field('width',t('Margin ± %','الهامش ± ٪'),20,1,50,.1))+'<label>'+t('Pay floor','أرضية الراتب')+'<select id="cp-floor"><option>'+t('None','بدون')+'</option><option>'+t('Minimum','الحد الأدنى')+'</option><option>'+t('Midpoint','منتصف الدرجة')+'</option></select></label><label><input type="checkbox" id="cp-limit"> '+t('Cap at target maximum without cutting existing pay','تطبيق سقف الدرجة دون خفض الراتب الحالي')+'</label><div id="cp-bands"></div>')+'</div></div>'+
 '<div class="cp-actions cp-control">'+button('print',t('Executive report · PDF','تقرير الإدارة · PDF'))+button('download',t('Export scenario · Excel','تصدير السيناريو · Excel'))+button('transfer',dash?t('Send selection to salary analysis ↗','انقل الاختيار لتحليل الرواتب ↗'):t('Send selection to dashboard analysis ↗','انقل الاختيار لتحليل لوحة القوى العاملة ↗'))+'</div>'+
 '<div id="cp-plan"><h3>'+t('Compare two plans','مقارنة خطتين')+'</h3><div class="cp-control"><p>'+t('B uses the same people, promotions, bands, months and budget as A. Only the two rates change. Start by editing B or fitting its general raise to the budget.','البديلة تستخدم نفس الموظفين والترقيات والدرجات والفترة والميزانية. غيّر النسبتين فقط أو احسب نسبة عامة تناسب الميزانية.')+'</p><div id="cp-alt">'+grid(field('altRaise',t('B · General raise %','B · زيادة عامة ٪'),3)+field('altPromo',t('B · Promotion %','B · زيادة الترقية ٪'),10))+'</div></div><div id="cp-compare"></div><div class="cp-control cp-actions">'+button('fit',t('Fit B to budget','اضبط البديلة وفق الميزانية'))+button('swap',t('Swap A and B','بدّل بين الخطتين'))+'</div><p class="cp-control">'+t('The budget tool holds B promotions fixed and finds the highest affordable cost in 0.01% steps up to 100%. For equal costs it selects the lowest rate. Switching plans changes the analysis only.','يثبّت الحساب نسبة ترقية البديلة ويبحث عن أعلى تكلفة ممكنة ضمن الميزانية بخطوة 0.01٪ حتى 100٪. عند تساوي التكلفة يختار أقل نسبة. تبديل الخطتين يغيّر التحليل فقط.')+'</p></div>'+
 '<p id="cp-invalid"  role="alert"></p><div id="cp-summary"></div><div id="cp-horizon"></div><div class="cp-control" id="cp-lines"></div>'+
 panel(t('How the comparisons work','منهجية المقارنة'),'<p>'+t('Basic pay only. Peer gaps use the median of at least three employees with the same company, department, title and grade, including the employee. A gap beyond the threshold calls for review, not a finding of discrimination. Outliers use 1.5 × IQR for groups of five or more. Compression compares adjacent grade medians in each company and department. Overlap compares observed extremes. Small groups are sensitive to individual salaries.','المقارنة على الأساسي فقط. تُحسب الفجوة مقابل وسيط ثلاثة موظفين على الأقل بنفس الشركة والإدارة والمسمى والدرجة، بمن فيهم الموظف. تجاوز العتبة يستدعي المراجعة ولا يثبت تمييزًا. تُرصد القيم الشاذة خارج 1.5 من المدى الربيعي للمجموعات من خمسة أفراد فأكثر. يقارن الانضغاط وسيطي درجتين متجاورتين داخل الشركة والإدارة، ويقارن التداخل أعلى وأدنى الأجور المرصودة. تتأثر العينات الصغيرة براتب فرد واحد.')+'</p>')
const errors={
 horizon:t('Check the forecast inputs. Use whole people and percentages to two decimal places.','راجع مدخلات التوقع. أدخل أعدادًا صحيحة للموظفين ونسبًا بمنزلتين عشريتين على الأكثر.'),
 bookLimit:t('Use a standard XLSX up to 20 MB with smaller sheets.','استخدم ملف XLSX حتى 20 ميجابايت بأوراق أصغر.'),size:t('Maximum workbook size is 20 MB.','الحد الأقصى للملف 20 ميجابايت.'),count:t('Count must be 1–10,000.','العدد من 1 إلى 10,000.'),
 amount:t('Check positive basic pay and nonnegative allowances (up to QAR 1,000,000, two decimals).','راجع الأساسي الموجب والبدلات غير السالبة بحد أقصى مليون ريال ومنزلتين عشريتين.'),
 empty:t('No active employees.','لا يوجد موظفون نشطون.'),duplicate:t('Duplicate employee ID.','رمز موظف مكرر.'),missing:t('Missing ID, company, department or job.','ينقص الرمز أو الشركة أو الإدارة أو المسمى.'),
 grade:t('Use G1–G8 or leave grade blank.','اختر G1 إلى G8 أو اترك الدرجة فارغة.'),promotion:t('Promotion grade must exceed the current grade.','يجب أن تكون درجة الترقية أعلى من الدرجة الحالية.'),
 market:t('Check market source, unique titles and P25 ≤ P50 ≤ P75.','راجع المصدر وعدم تكرار المسمى وترتيب P25 ≤ P50 ≤ P75.'),
 columns:t('Use the Employees sheet and template headings.','استخدم ورقة Employees وعناوين القالب.'),status:t('Recalculate and save employee status in Excel.','أعد حساب حالة الموظف واحفظ الملف في Excel.'),
 policy:t('Check the input ranges before calculating.','راجع حدود المدخلات قبل الحساب.')
}
let data=[],markets=new Map(),kind='',page=0,last=null,dirty=false,scope='',sourceName=''
const visible=()=>data.filter(r=>(!$('company').value||r.co===$('company').value)&&(!$('dept').value||r.dept===$('dept').value))
function options(id,list,first){
 const el=$(id)
 el.replaceChildren(...(first?[new Option(first,'')]:[]),...list.map(v=>new Option(v,v)))
}
function distinct(a,k){return [...new Set(a.map(r=>r[k]))].sort()}
function showError(e){$('error').textContent=(errors[e.message]||t('Unable to read this workbook. Use the Excel template.','تعذرت قراءة الملف. استخدم قالب Excel.'))+(e.line?' · '+t('Row ','صف ')+e.line:'')}
function guard(fn){return async()=>{try{$('error').textContent='';await fn()}catch(e){showError(e)}}}
const code=g=>g?'G'+g:'—'
const grades=Array.from({length:8},(_,i)=>'G'+(i+1))
options('grade',grades,t('Unmapped','غير محددة'));options('to',grades,t('No promotion','بدون ترقية'))
function setPerson(){
 const r=visible().find(x=>x.id===$('person').value)
 $('grade').value=r?.g?code(r.g):'';$('to').value=r?.to?code(r.to):''
}
function setJob(){
 const rows=visible().filter(x=>x.job===$('job').value)
 options('person',rows.map(x=>x.id),t('All in job','الجميع بهذا المسمى'))
 if(rows.length===1)$('person').selectedIndex=1
 setPerson()
}
function setMarket(){
 const m=markets.get(C.key($('marketJob').value))
 ;['P25','P50','P75'].forEach((k,i)=>$(k).value=m?m.v[i]/100:'')
 $('source').value=m?.source||''
}
function filter(){
 const jobs=distinct(visible(),'job')
 options('job',jobs);options('marketJob',jobs);setJob();setMarket();page=0;render()
}
function setCompany(){
 options('dept',distinct(data.filter(r=>!$('company').value||r.co===$('company').value),'dept'),t('All departments','كل الإدارات'));filter()
}
const keys=['base','growth','width','raise','promo','months','budget','threshold']
function load(rows,bench,type,settings=[3500,25,20,5,12,12,0,10,0,0],label='',horizon){
 if(dirty&&!confirm(t('Replace the current scenario and its edits?','استبدال السيناريو وتعديلاته؟')))return
 resetHorizon(horizon)
 data=rows;markets=bench;kind=type;sourceName=label;dirty=false;$('error').textContent=''
 $('altRaise').value=settings[10]??3;$('altPromo').value=settings[11]??10
 keys.forEach((k,i)=>$(k).value=settings[i]);$('floor').selectedIndex=settings[8];$('limit').checked=!!settings[9]
 $('notice').textContent=modes[kind]+(label?' · '+label:'')
 options('company',distinct(rows,'co'),t('All companies','كل الشركات'));setCompany()
}
const sync=guard(()=>{
 const feed=window.compFeed()
 if(!feed.rows.length){data=[];kind=feed.kind;render();$('notice').textContent=errors.empty;return}
 load(C.validate(feed.rows),new Map(),feed.kind,feed.settings,feed.scope)
})
$('sync').onclick=sync
$('company').onchange=setCompany;$('dept').onchange=filter;$('job').onchange=setJob;$('person').onchange=setPerson;$('marketJob').onchange=setMarket
$('apply').onclick=guard(()=>{
 const g=$('grade').selectedIndex,to=$('to').selectedIndex
 if(to&&(!g||to<=g))throw Error('promotion')
 const targets=visible().filter(r=>r.job===$('job').value&&(!$('person').value||r.id===$('person').value))
 if(!targets.length)throw Error('empty')
 if(targets.length>1&&!confirm(t('Update all matching groups? ','تعديل كل المجموعات المطابقة؟ ')+targets.length))return
 for(const r of targets){r.g=g;r.to=to}
 dirty=true;render()
 $('notice').textContent=t('Updated records: ','السجلات المعدّلة: ')+targets.length
})
$('save').onclick=guard(()=>{
 const m=C.market($('marketJob').value,['P25','P50','P75'].map(k=>$(k).value),$('source').value)
 markets.set(C.key(m.job),m);dirty=true;render()
 $('notice').textContent=t('Market reference saved for ','تم تطبيق المرجع على ')+m.job
})
$('delete').onclick=()=>{markets.delete(C.key($('marketJob').value));dirty=true;setMarket();render()}
$('policy').oninput=()=>{dirty=true;render()}
function demo(){
 const job=t('Technician','فني'),co=t('Sample Co','شركة تجريبية'),dept=t('Maintenance','الصيانة')
 const rows=[3200,4000,4050,4100,4200,6500,3850,4150,4200,4300,4600,5100].map((basic,i)=>({id:'D'+(101+i),job,co,dept,basic,allow:850,g:i<6?2:3,to:i===1?3:0}))
 const m=C.market(job,[3500,4250,5200],t('Fictional example','مثال افتراضي'))
 load(C.validate(rows),new Map([[C.key(job),m]]),'example')
}
$('example').onclick=demo
const labels=[t('ID','الرمز'),job,grade,t('Basic','الأساسي'),t('Peer gap','فجوة الزملاء'),t('Market P50 ratio','نسبة السوق P50'),t('New basic','الأساسي الجديد'),t('Review','المراجعة')]
function flags(r){
 const a=[]
 if(!r.g)a.push(t('No grade','بلا درجة'))
 if(r.pos===-1)a.push(t('Below band','دون النطاق'))
 if(r.pos===1)a.push(t('Above band','فوق النطاق'))
 if(r.flagged)a.push(t('Peer gap','فجوة'))
 if(r.outlier)a.push(t('Outlier','قيمة شاذة'))
 if(r.m&&r.b<r.m.v[0])a.push('< P25')
 if(r.m&&r.b>r.m.v[2])a.push('> P75')
 return a.join(' · ')||'—'
}
function comparisonRows(a){
 return a.map(r=>[r.co,r.dept,'G'+r.g+' / G'+(r.g+1),r.lo.n+' / '+r.hi.n,cash(r.lo.mid)+' / '+cash(r.hi.mid),pct(r.gap),
 [r.gap<0?t('Inversion','انعكاس'):r.compressed?t('Compression','تقارب'):'',r.overlap?t('Overlap','تداخل'):'',Math.min(r.lo.n,r.hi.n)<3?t('Small group','عينة صغيرة'):''].filter(Boolean).join(' · ')||'—'])
}
const compHead=[company,dept,t('Grades','الدرجات'),t('Staff','الأعداد'),t('Medians','الوسيطان'),t('Gap','الفجوة'),t('Review','المراجعة')]
const compareHead=[t('Period · QAR','الفترة · ريال'),t('A · Active','A · الحالية'),t('B · Alternative','B · البديلة'),t('B − A','B − A')]
const horizonKeys=['year','fee','infl2','infl3',...[0,1,2].flatMap(i=>['growthY','exitY','targetY','budgetY'].map(k=>k+i))]
const startYear=Math.min(2097,Math.max(2027,new Date().getFullYear()))
const defaultPlan=[startYear,0,3,3,...[1,2,3].flatMap(()=>[5,10,null,0])]
const forecastTitle=t('Three-year workforce plan','تخطيط القوى العاملة لثلاث سنوات')
const help=t('Estimates assume evenly timed staffing changes and the same pay mix for new hires. Annual payroll uses average opening and closing headcount. A and B apply once for the funded months in year one and carry forward. Later increases compound on basic pay only. Allowances per person stay fixed. No forced exits. Costs exclude benefits, overtime and other liabilities.','يفترض التقدير تغيّر الأعداد بالتساوي خلال السنة وتعيين الجدد بنفس متوسط الأجور. تُحسب الرواتب على متوسط عدد أول وآخر السنة. تسري زيادات الخطتين مرة واحدة لأشهر التمويل في السنة الأولى وتستمر بعدها. تتراكم زيادات السنتين التاليتين على الأساسي فقط مع ثبات بدلات الفرد. لا يُفترض إنهاء خدمات إضافية. التكاليف لا تشمل المزايا الأخرى أو الإضافي أو الالتزامات.')
const horizonLabels=[t('Year','السنة'),t('Opening','البداية'),t('Target','المستهدف'),t('Exits','المغادرات'),t('Replacements','إحلال'),t('Growth hires','توسع'),t('Total hires','إجمالي التعيينات'),t('Closing','النهاية'),t('Above target','فوق الهدف')]
const costLabels=[horizonLabels[0],t('Avg. staff','متوسط العدد'),t('Hiring','التوظيف'),t('Budget','الميزانية'),t('Payroll A','رواتب A'),t('Payroll B','رواتب B'),t('Total A','إجمالي A'),t('Total B','إجمالي B'),t('Balance A','متبقي A'),t('Balance B','متبقي B')]
const yearCards=[0,1,2].map(i=>'<fieldset><legend id="cp-yearLabel'+i+'"></legend>'+
 field('growthY'+i,t('Headcount growth %','نمو العدد ٪'),5,-100)+
 field('targetY'+i,t('Exact target · optional','الهدف العددي · اختياري'),'',0,10000000,1).replace(' required','')+
 field('exitY'+i,t('Expected exits %','المغادرات المتوقعة ٪'),10)+
 field('budgetY'+i,t('Annual budget · QAR','الميزانية السنوية · ريال'),0,0,1e12)+'</fieldset>').join('')
$('horizon').innerHTML='<h3>'+forecastTitle+'</h3><div class="cp-control" id="cp-assumptions"><p>'+t('Illustrative assumptions. An exact target overrides growth. Each annual budget covers payroll plus hiring, separate from the raise budget. Zero budget means unset.','الافتراضات للتجربة. إدخال عدد مستهدف يلغي نسبة النمو لتلك السنة. الميزانية السنوية للرواتب والتوظيف منفصلة عن ميزانية الزيادات. الصفر يعني عدم تحديد ميزانية.')+'</p>'+
 grid(field('year',t('First year','سنة البداية'),startYear,2000,2097,1)+field('fee',t('Cost per hire · QAR','تكلفة التعيين للفرد · ريال'),0,0,1000000)+field('infl2',t('Year 2 basic growth %','زيادة الأساسي للسنة الثانية ٪'),3)+field('infl3',t('Year 3 basic growth %','زيادة الأساسي للسنة الثالثة ٪'),3))+
 '<div class="cp-years">'+yearCards+'</div></div><div id="cp-outlook" aria-live="polite"></div><p class="cp-method">'+help+'</p><div class="cp-actions cp-control">'+button('resetH',t('Reset forecast inputs','استعادة افتراضات التوقع'))+button('exportH',t('Download full Excel','تنزيل ملف Excel الكامل'))+button('printH',t('Print report / PDF','طباعة التقرير / PDF'))+'<a href="#comp">'+t('Change staff or pay plans','تعديل الموظفين أو خطط الأجور')+'</a></div>'
function resetHorizon(values=defaultPlan){
 C.validateHorizon(values)
 horizonKeys.forEach((k,i)=>$(k).value=values[i]??'')
}
function planValues(){
 return horizonKeys.map(k=>k.startsWith('targetY')&&$(k).value===''?null:$(k).valueAsNumber)
}
function refreshHorizon(){
 const out=$('outlook')
 for(let i=0;i<3;i++){
  $('yearLabel'+i).textContent=$('year').validity.valid?$('year').valueAsNumber+i:t('Year ','السنة ')+(i+1)
  const growth=$('growthY'+i)
  growth.disabled=$('targetY'+i).value!==''
  if(growth.disabled&&(!Number.isFinite(growth.valueAsNumber)||growth.valueAsNumber < -100||growth.valueAsNumber>100||Math.abs(growth.valueAsNumber*100-Math.round(growth.valueAsNumber*100))>1e-6))growth.value=0
 }
 for(const k of ['exportH','printH','print','download','transfer'])$(k).disabled=true
 if(!last?.comparison){out.textContent=t('Check the inputs in both pay plans above.','راجع مدخلات خطتي الرواتب أعلاه.');return}
 last.horizon=null
 if($('assumptions').querySelector(':invalid')){out.textContent=errors.horizon;return}
 const values=planValues()
 let h
 try{h=C.forecast(last.detail,last.policy,last.comparison.q,values)}
 catch(e){out.textContent=errors[e.message]||errors.horizon;return}
 const movement=h.years.map(y=>[y.year,y.opening,y.target,y.exits,y.replacement,y.expansion,y.hires,y.close,y.excess])
 const qar=x=>x===null?null:x/100
 const costs=h.years.map((y,i)=>[y.year,y.avg,qar(y.recruitment),values[7+i*4]||null,...['payroll','cost','balance'].flatMap(k=>y.plans.map(s=>qar(s[k])))])
 last.horizon={values,h,movement,costs}
 const max=Math.max(...h.years.map(y=>y.hires),1)
 const charts=h.years.map(y=>'<div class="cp-hirebar"><b>'+y.year+'</b><div><i style="width:'+100*y.replacement/max+'%"></i><i style="width:'+100*y.expansion/max+'%"></i></div><b>'+y.hires+'</b></div>').join('')
 const tiles=[[t('Final staff','العدد النهائي'),fmt(h.closing)],[t('Hires needed','التعيينات المطلوبة'),fmt(h.hires)],['A · QAR',cash(h.costs[0])],['B · QAR',cash(h.costs[1])]]
 const diff=h.costs[1]-h.costs[0]
 const rates=[last.policy,last.comparison.q].map((p,i)=>(i?'B':'A')+' '+pct(p.raise)+' / '+pct(p.promo)).join(' · ')
 const alerts=h.years.flatMap(y=>[
  ...(y.excess?[y.year+' · '+t('Staff above target after expected departures: ','العدد فوق المستهدف بعد المغادرات المتوقعة: ')+y.excess]:[]),
  ...y.plans.flatMap((s,j)=>s.balance<0?[y.year+' · '+['A','B'][j]+t(' over budget by QAR ',' تتجاوز الميزانية بالريال ')+cash(-s.balance)]:[])
 ])
 out.innerHTML='<p>'+esc(scope)+' · '+h.years[0].year+'–'+h.years[2].year+'</p><p class="cp-method">'+t('Year 1 general / promotion rates','نسب الزيادة العامة والترقية في السنة الأولى')+' · <bdi dir="ltr">'+rates+'</bdi></p><div class="cp-forecast-tiles">'+tiles.map(([k,v])=>'<div>'+k+'<bdi>'+v+'</bdi></div>').join('')+'</div>'+
 '<p>'+t('Three-year cost difference (B − A) · QAR ','فرق تكلفة السنوات الثلاث (B − A) بالريال ')+'<bdi dir="ltr">'+cash(diff)+'</bdi></p>'+
 (alerts.length?'<ul class="cp-warn">'+alerts.map(s=>'<li>'+s+'</li>').join('')+'</ul>':'')+
 '<div class="cp-legend"><span>'+horizonLabels[4]+' · '+h.replacement+'</span><span>'+horizonLabels[5]+' · '+h.expansion+'</span></div>'+charts+
 table(horizonLabels,movement)+'<h3>'+t('Annual costs and budget balances · QAR','التكاليف السنوية والمتبقي من الميزانية بالريال')+'</h3>'+
 table(costLabels,costs.map(r=>r.map((v,i)=>v===null?'—':i?fmt(v):v)))+
 '<p class="cp-method">'+t('Cost per hire · QAR ','تكلفة التعيين للفرد بالريال ')+fmt(values[1])+' · '+t('Basic growth Y2 / Y3','زيادة الأساسي للسنتين الثانية والثالثة')+' '+pct(values[2])+' / '+pct(values[3])+' · '+t('Year 1 funded months: ','أشهر الزيادة بالسنة الأولى: ')+last.policy.months+'</p>'
 for(const k of ['exportH','printH','print','download','transfer'])$(k).disabled=false
}
$('assumptions').oninput=()=>{dirty=true;refreshHorizon()}
$('resetH').onclick=()=>{resetHorizon();dirty=true;refreshHorizon()}
$('exportH').onclick=()=>$('download').click()
$('printH').onclick=()=>$('print').click()

function compareRates(){
 try{updateComparison()}finally{refreshHorizon()}
}
function updateComparison(){
 const area=$('compare')
 $('swap').disabled=$('fit').disabled=true
 area.replaceChildren()
 if(!last)return
 last.comparison=null
 $('transfer').disabled=$('download').disabled=$('print').disabled=true
 if($('alt').querySelector(':invalid')){area.textContent=errors.policy;return}
 const p=last.policy,q={...p,raise:$('altRaise').valueAsNumber,promo:$('altPromo').valueAsNumber}
 let a,b,fit
 try{
  a=C.breakdown(last.detail,p);b=C.breakdown(last.detail,q);fit=C.fit(last.detail,q)
 }catch(e){area.textContent=errors.amount;return}
 const row=(name,x,y,unit=100)=>[name,x/unit,y/unit,(y-x)/unit]
 const matrix=[
  row(t('General raises','الزيادات العامة'),a.general,b.general),
  row(t('Promotions','الترقيات'),a.promotions,b.promotions),
  row(t('Floor top-ups','استكمال الحد المحدد'),a.floor,b.floor),
  row(t('Reduction from caps','أثر سقف الدرجة'),0-a.cap,0-b.cap),
  row(t('Total cost','التكلفة الإجمالية'),a.cost,b.cost),
  ...(p.budget?[row(t('Budget left','المتبقي من الميزانية'),p.budget-a.cost,p.budget-b.cost)]:[]),
  row(t('Employees with a raise','المستفيدون'),a.benefit,b.benefit,1),
  row(t('Still below grade','دون النطاق بعد الخطة'),a.remaining,b.remaining,1),
  row(t('Above grade after plan','فوق النطاق بعد الخطة'),a.above,b.above,1)]
 last.comparison={matrix,q}
 const diff=b.cost-a.cost
 const verdict=diff===0?t('Equal period cost','نفس تكلفة الفترة'):diff<0?t('B saves QAR ','البديلة توفر بالريال ')+cash(-diff):t('B costs an extra QAR ','تكلفة إضافية للبديلة بالريال ')+cash(diff)
 const fitText=!fit?t('Enter a period budget to calculate a rate for B.','أدخل ميزانية الفترة لحساب نسبة للخطة البديلة.'):fit.shortfall?t('Even at 0% general raise, B exceeds budget by QAR ','حتى مع زيادة عامة صفرية، تتجاوز البديلة الميزانية بالريال ')+cash(fit.shortfall):fit.fixed?t('Changing the general rate has no effect on cost.','تغيير النسبة العامة لا يؤثر على التكلفة.'):t('Funded general rate for B: ','نسبة الزيادة العامة الممكن تمويلها للبديلة: ')+pct(fit.rate)+t(' · QAR remaining ',' · المتبقي بالريال ')+cash(fit.balance)
 const rates=t('General / promotion','عامة / ترقية')+' · A '+pct(p.raise)+' / '+pct(p.promo)+' · B '+pct(q.raise)+' / '+pct(q.promo)
 area.innerHTML='<p class="cp-context">'+esc(scope)+' · '+p.months+t(' months',' شهر')+' · '+t('Budget ','الميزانية ')+(p.budget?cash(p.budget):'—')+' QAR</p><p dir="auto">'+rates+'</p><div class="cp-verdict">'+verdict+'</div>'+table(compareHead,matrix.map(([name,...v])=>[name,...v.map(fmt)]))+'<p id="cp-fitText" role="status">'+fitText+'</p>'
 $('transfer').disabled=$('download').disabled=$('print').disabled=false
 $('swap').disabled=false
 if(fit?.rate!=null){
  $('fit').disabled=false
  $('fit').onclick=()=>{$('altRaise').value=fit.rate;dirty=true;compareRates()}
 }
}
$('alt').oninput=()=>{dirty=true;compareRates()}
$('swap').onclick=()=>{
 for(const [a,b] of [['raise','altRaise'],['promo','altPromo']]){
  const tmp=$(a).value;$(a).value=$(b).value;$(b).value=tmp
 }
 dirty=true;render()
}

function render(){
 last=null;compareRates()
 $('summary').replaceChildren();$('lines').replaceChildren();$('bands').replaceChildren()
 $('transfer').disabled=$('download').disabled=$('print').disabled=true
 if(!data.length){$('invalid').textContent=errors.empty;return}
 if($('policy').querySelector(':invalid')){$('invalid').textContent=errors.policy;return}
 const num=id=>$(id).valueAsNumber
 const policy={bands:C.bands(num('base'),num('growth'),num('width')),raise:num('raise'),promo:num('promo'),months:num('months'),threshold:num('threshold'),floor:$('floor').selectedIndex,limit:$('limit').checked,budget:Math.round(num('budget')*100)}
 try{last=C.analyze(visible(),policy,markets)}catch(e){$('invalid').textContent=errors[e.message]||errors.policy;return}
 $('invalid').textContent=''
 $('transfer').disabled=$('download').disabled=$('print').disabled=false
 const {total:v,detail,comparisons}=last
 last.policy=policy
 scope=[modes[kind],sourceName,$('company').selectedOptions[0]?.text,$('dept').selectedOptions[0]?.text].filter(Boolean).join(' · ')
 compareRates()
 last.stats=[
 [t('Employees','الموظفون'),v.n],[t('Current monthly','الشهري الحالي'),cash(v.now)],[t('Proposed monthly','الشهري المقترح'),cash(v.next)],[t('Budget impact','تكلفة الفترة'),cash(v.cost)],
 [t('Budget remaining','المتبقي من الميزانية'),policy.budget?cash(policy.budget-v.cost):'—'],[t('Promotions','الترقيات'),v.promoted],[t('Unmapped','بلا درجة'),v.missing],[t('Below / above band','دون النطاق / فوقه'),v.below+' / '+v.above],
 [t('Peer gaps / assessed','فجوات / تم تقييمهم'),v.flags+' / '+v.peers],[t('Outliers','قيم شاذة'),v.outliers],[t('Market coverage','تغطية السوق'),v.market+' / '+v.n],[t('Below band after plan','دون النطاق بعد الخطة'),v.remaining]]
 last.terms=t('Months','الأشهر')+' '+policy.months+' · '+t('Raise','الزيادة')+' '+pct(policy.raise)+' · '+t('Promotion','الترقية')+' '+pct(policy.promo)+' · '+t('Threshold','العتبة')+' '+pct(policy.threshold)+' · '+t('Budget','الميزانية')+' '+(policy.budget?cash(policy.budget):'—')+' · '+t('Floor / cap','الحد الأدنى / السقف')+' '+[$('floor').selectedOptions[0].text,policy.limit?t('Yes','نعم'):t('No','لا')].join(' / ')
 const note=t('Monthly QAR including fixed allowances. Only basic pay changes. Unmapped employees receive the general raise without band checks. Peer and market gaps are review signals.','المبالغ الشهرية بالريال مع البدلات الثابتة. تتغير الرواتب الأساسية فقط. يحصل غير المصنفين على الزيادة العامة دون اختبار الحدود. الفجوات مؤشرات للمراجعة.')
 const issues=comparisons.filter(r=>r.compressed||r.overlap)
 const compare=issues.length?t('Grade pairs to review: ','أزواج الدرجات للمراجعة: ')+issues.length:comparisons.length?t('No compression or overlap at this threshold.','لا يوجد تقارب أو تداخل عند هذه العتبة.'):t('Assign adjacent grades in one company and department to compare them.','عيّن درجتين متجاورتين داخل شركة وإدارة واحدة للمقارنة.')
 const plan=policy.budget&&v.cost>policy.budget?t('Over budget by QAR ','تجاوز الميزانية بالريال ')+cash(v.cost-policy.budget):''
 last.range=policy.bands.map(([lo,mid,hi],i)=>['G'+(i+1),cash(lo),cash(mid),cash(hi)])
 $('bands').innerHTML=table([grade,t('Minimum','الأدنى'),t('Midpoint','المنتصف'),t('Maximum','الأعلى')],last.range)
 const payByGrade=Array.from({length:9},(_,i)=>detail.filter(r=>r.g===i)).filter(a=>a.length).map(a=>{
  const sum=a.reduce((s,r)=>s+r.change,0)
  return [code(a[0].g),a.reduce((s,r)=>s+r.n,0),sum]
 })
 const peak=Math.max(1,...payByGrade.map(r=>r[2]))
 const bars=payByGrade.map(([g,n,x])=>'<div class="cp-bar"><span>'+g+' · '+n+'</span><i><b style="width:'+100*x/peak+'%"></b></i><bdi>'+cash(x)+'</bdi></div>').join('')
 const references=[...new Set(detail.filter(r=>r.m).map(r=>r.m.source))]
 $('summary').innerHTML='<h3>'+t('Executive summary · QAR','الملخص التنفيذي · ريال قطري')+'</h3><p>'+esc(scope)+'</p><p>'+last.terms+'</p><div class="cp-kpis">'+last.stats.map(([a,b])=>'<div>'+a+'<bdi>'+b+'</bdi></div>').join('')+'</div><strong>'+plan+'</strong><p>'+note+'</p><h3>'+t('Monthly increase by current grade · staff','الزيادة الشهرية حسب الدرجة الحالية · العدد')+'</h3>'+bars+
 '<h3>'+t('Grade compression and overlap','تقارب الدرجات وتداخل الأجور')+'</h3><p>'+compare+'</p>'+(comparisons.length?table(compHead,comparisonRows(comparisons.slice(0,12))):'')+(comparisons.length>12?'<p>'+t('First 12 pairs. Export Excel for the full list.','أول 12 زوجًا. صدّر Excel للقائمة الكاملة.')+'</p>':'')+
 (references.length?'<p>'+source+' · '+esc(references.join(' · '))+'</p>':'')
 $('lines').innerHTML='<h3>'+t('Review records','مراجعة السجلات')+'</h3><p>'+t('Select an ID to review the grade or promotion.','اضغط على الرمز لمراجعة الدرجة أو الترقية.')+'</p>'+grid(select('filter',t('Focus','عرض'))+'<label>'+t('Search ID or job','بحث بالرمز أو المسمى')+'<input type="search" id="cp-find"></label>')+'<div id="cp-body"></div>'
 options('filter',[t('Flagged','تنبيهات'),t('Missing grades','بدون درجة'),t('Peer gaps','فجوات'),t('Outliers','قيم شاذة'),t('Market data','بيانات السوق'),t('Below band after A','دون النطاق بعد A'),t('Above band after A','فوق النطاق بعد A'),t('Promotions','الترقيات')],t('All records','كل السجلات'))
 $('filter').onchange=$('find').oninput=()=>{page=0;lines()}
 page=0;lines()
}
function lines(){
 const q=$('find').value.trim().toLowerCase()
 const a=last.detail.filter(r=>[true,flags(r)!=='—',!r.g,r.flagged,r.outlier,r.m,r.g&&r.next<last.policy.bands[(r.to||r.g)-1][0],r.g&&r.next>last.policy.bands[(r.to||r.g)-1][2],r.to][$('filter').selectedIndex]&&[r.id,r.job].join(' ').toLowerCase().includes(q))
 const start=page*15
 $('body').innerHTML=table(labels,a.slice(start,start+15).map(r=>[r.id,r.job+(r.n>1?' × '+r.n:''),code(r.g)+(r.to?' → '+code(r.to):''),cash(r.b),pct(r.gap),pct(r.ratio),cash(r.next),flags(r)]))+
 '<div class="cp-actions">'+button('prev',t('Previous','السابق'))+(a.length?start+1:0)+'–'+Math.min(start+15,a.length)+' / '+a.length+button('next',t('Next','التالي'))+'</div>'
 $('body').querySelectorAll('tbody tr').forEach((tr,i)=>{
  const r=a[start+i],cell=tr.cells[0],b=document.createElement('button')
  b.type='button';b.textContent=r.id;b.className='cp-edit'
  b.setAttribute('aria-label',t('Review assignment ','راجع الدرجة ')+r.id)
  b.onclick=()=>{
   $('job').value=r.job;setJob();$('person').value=r.id;setPerson()
   $('job').closest('details').open=true
   $('grade').focus();$('grade').scrollIntoView({block:'center'})
  }
  cell.replaceChildren(b)
 })
 $('prev').disabled=!page;$('next').disabled=start+15>=a.length
 $('prev').onclick=()=>{page--;lines()};$('next').onclick=()=>{page++;lines()}
}
const head=['Employee ID','Company','Department','Job title','Basic QAR','Allowances QAR','Grade','Promote to','Count']
const marketHead=['Job title','P25','P50','P75','Source / date']
let reader
function excel(){
 if(window.XLSX)return Promise.resolve(window.XLSX)
 return reader||=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.integrity='sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';s.src='/assets/vendor/xlsx-0.20.3.full.min.js?v=127c98d3f1921d01'
  s.onload=()=>resolve(window.XLSX);s.onerror=()=>{reader=null;reject(Error('load'))};document.head.append(s)
 })
}
function sheet(X,book,name,rows){
 const ws=X.utils.aoa_to_sheet(rows)
 ws['!cols']=rows[0].map((v,i)=>({wch:Math.min(52,Math.max(16,...rows.slice(0,60).map(r=>String(r[i]??'').length+4)))}))
 X.utils.book_append_sheet(book,ws,name)
}
$('template').onclick=guard(async()=>{
 const X=await excel(),wb=X.utils.book_new()
 sheet(X,wb,'Employees',[head])
 sheet(X,wb,'Market',[marketHead])
 sheet(X,wb,'Planning inputs',[C.horizonFields,defaultPlan])
 sheet(X,wb,'Guide',[
 ['Compensation planning · monthly QAR','تخطيط الرواتب · مبالغ شهرية بالريال'],
 ['Employees: one row per ID. Count defaults to 1.','صف لكل رمز وظيفي فردي. العدد الافتراضي 1.'],
 ['Use 0 for no allowance. Grade G1–G8 optional.','أدخل صفرًا دون بدلات. الدرجة اختيارية من G1 إلى G8.'],
 ['Promote to: higher grade or blank.','درجة الترقية أعلى من الحالية أو فارغة.'],
 ['Market: unique job title, P25 ≤ P50 ≤ P75, source and date.','السوق: مسمى فريد ومئينات مرتبة ومصدر وتاريخ.'],
 ['Example only','مثال فقط'],head,['A001','Demo','Sales','Sales rep',5500,1000,'G3','G4',1]])
 X.writeFile(wb,'Compensation-Template.xlsx')
})
$('file').onchange=guard(async()=>{
 const f=$('file').files[0];if(!f)return
 $('file').value='';$('file').disabled=true
 try{
  if(f.size>20*1024*1024)throw Error('size')
  const X=await excel(),wb=await BookGuard.run('/assets/js/book-reader.js',f,buf=>({buf,kind:'comp'}))
  const result=C.importData(X,wb)
  load(result.rows,result.markets,'excel',result.settings,'',result.horizon)
 }finally{$('file').disabled=false}
})
$('download').onclick=guard(async()=>{
 const X=await excel(),wb=X.utils.book_new()
 if(!last?.horizon)return
 const {detail,comparisons,policy}=last
 sheet(X,wb,'Summary',[[t('Scope','النطاق'),scope],[t('Policy','السياسة'),last.terms],...last.stats])
 sheet(X,wb,'Employees',[head,...detail.map(r=>[r.id,r.co,r.dept,r.job,r.b/100,r.a/100,r.g?code(r.g):'',r.to?code(r.to):'',r.n])])
 sheet(X,wb,'Market',[marketHead,...[...new Set(detail.map(r=>r.m).filter(Boolean))].map(m=>[m.job,...m.v.map(v=>v/100),m.source])])
 const alt=last.comparison
 sheet(X,wb,'Scenario',[[...C.fields,...(alt?['B raise %','B promotion %']:[])],[...keys.map(k=>$(k).valueAsNumber),policy.floor,Number(policy.limit),...(alt?[alt.q.raise,alt.q.promo]:[])]])
 if(alt)sheet(X,wb,'Plan comparison',[compareHead,...alt.matrix,
  [t('Raise %','الزيادة ٪'),policy.raise,alt.q.raise],
  [t('Promotion %','الترقية ٪'),policy.promo,alt.q.promo],
  [t('Months','الشهور'),policy.months,policy.months]])
 sheet(X,wb,'Analysis',[['ID','Current grade','New grade','Peer count','Peer median','Gap %','Basic / P50 %','New basic','Monthly delta','Period delta','Review'],...detail.map(r=>[r.id,code(r.g),code(r.to||r.g),r.peer?.n??0,r.peer?.n>=3?r.peer.mid/100:null,r.gap,r.ratio,r.next/100,r.change/100,r.change*policy.months/100,flags(r)])])
 sheet(X,wb,'Grades',[['Grade','Min','Mid','Max'],...policy.bands.map((a,i)=>[code(i+1),...a.map(v=>v/100)])])
 sheet(X,wb,'Compression',[compHead,...comparisonRows(comparisons)])
 const {values,movement,costs,h}=last.horizon
 sheet(X,wb,'Planning inputs',[C.horizonFields,values])
 sheet(X,wb,'Workforce plan',[horizonLabels,...movement])
 sheet(X,wb,'Workforce costs',[costLabels,...costs,[t('Three years','ثلاث سنوات'),null,null,null,null,null,h.costs[0]/100,h.costs[1]/100],[help]])
 X.writeFile(wb,'Compensation-Scenario.xlsx')
})
$('print').onclick=()=>{document.body.classList.add('cp-print');window.print()}
window.addEventListener('afterprint',()=>document.body.classList.remove('cp-print'))
window.addEventListener('workforce-changed',()=>{
 if(['demo','dashboard'].includes(kind)&&!dirty)sync()
 else $('notice').textContent=t('Dashboard changed. Load its selection to replace this snapshot.','تغيرت بيانات لوحة القوى العاملة. اضغط قراءة اختياره لتحديث النسخة.')
})
if(!dash)document.querySelector('main.scale form').addEventListener('input',()=>{
 if(kind==='scale')$('notice').textContent=t('Salary model changed. Reload salary groups to update this snapshot.','تغير نموذج الرواتب. أعد قراءة المجموعات لتحديث النسخة.')
})
// Explicit, one-time handoff to a same-origin tab. No employee data goes in the URL.
const lang=ar?'ar':'en'
const other='/'+lang+(dash?'/tools/salary-scale.html':'/projects/workforce-lab.html')
$('transfer').onclick=()=>{
 if(!last)return
 const settings=[...keys.map(k=>$(k).valueAsNumber),last.policy.floor,Number(last.policy.limit),...(last.comparison?[last.comparison.q.raise,last.comparison.q.promo]:[])]
 const rows=last.detail.map(({id,job,co,dept,g,to,b,a,n})=>({id,job,co,dept,g,to,basic:b/100,allow:a/100,n}))
 const refs=[...new Set(last.detail.map(r=>r.m).filter(Boolean))]
 const horizon=last.horizon.values
 const dest=window.open(other+'?snapshot=1#comp','_blank')
 if(!dest){$('error').textContent=t('Allow a new tab to transfer the scenario.','اسمح بفتح تبويب جديد لنقل السيناريو.');return}
 const send=e=>{
  if(e.origin!==location.origin||e.source!==dest||e.data!=='comp-ready'||dest.closed)return
  if(dest.location.pathname!==other)return
  dest.postMessage({type:'comp-snapshot',rows,refs,settings,horizon},location.origin)
  cleanup()
 }
 const timer=setTimeout(cleanup,45000)
 function cleanup(){clearTimeout(timer);window.removeEventListener('message',send)}
 window.addEventListener('message',send)
}
if(window.opener&&location.hash==='#comp'){
 const from=window.opener
 const accept=e=>{
  if(e.origin!==location.origin||e.source!==from||e.data?.type!=='comp-snapshot')return
  window.removeEventListener('message',accept)
  window.opener=null
  try{
   const {rows,settings,refs,horizon}=e.data
   const mapped=refs.map(m=>C.market(m.job,m.v.map(x=>x/100),m.source))
   load(C.validate(rows),new Map(mapped.map(m=>[C.key(m.job),m])),'shared',settings,'',horizon)
   document.getElementById('comp').scrollIntoView()
  }catch(err){showError(err)}
 }
 window.addEventListener('message',accept)
 from.postMessage('comp-ready',location.origin)
}

sync()
if(!dash&&location.hash==='#cp-horizon')requestAnimationFrame(()=>$('horizon').scrollIntoView())
})()
