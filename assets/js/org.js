(()=>{
'use strict'
const $=id=>document.getElementById(id),ar=document.documentElement.lang==='ar',t=(a,b)=>ar?a:b
const text=x=>String(x??'').trim(),escape=x=>String(x??'').replace(/[&<>"']/g,k=>'&#'+k.charCodeAt(0)+';')
const cols=['Employee ID','Name','Job title','Company','Department','Manager ID']
const fields=['id','name','job','co','dept','manager']
const labels=ar?['رقم الموظف','الاسم','المسمى الوظيفي','الشركة','القسم','المدير المباشر']:cols
const info=s=>{$('notice').textContent=s}
const all=t('كل الموظفين','All staff'),top=t('رأس الهيكل','Top level'),missing=t('بانتظار تحديد المدير','Manager pending')
const demo=t('بيانات افتراضية','Fictional data'),local=t('ملف محلي','Local file')
const option=(id,label)=>'<option value="'+escape(id)+'">'+escape(label)+'</option>'
const key=x=>text(x).toUpperCase()
let rows=[],by,children,roots,pending,counts,depth,focus='',history=[],editing='',source=demo,dirty=false,page=0,review=false
const sample=()=>{
 const co=t('مجموعة الآفاق','Horizon Group')
 const records=[]
 function add(name,job,dept,manager,company=co){
  const id='E'+String(records.length+1).padStart(3,'0')
  records.push({id,name,job,dept,co:company,manager})
  return id
 }
 const ceo=add(t('ريم سالم','Reem Salem'),t('الرئيس التنفيذي','Chief Executive Officer'),t('الإدارة التنفيذية','Executive Office'),'')
 const names=t(['سارة علي','طارق حسن','مي عمر','عادل ناصر'],['Sara Ali','Tarek Hassan','Mai Omar','Adel Nasser'])
 const teams=t(['الموارد البشرية','العمليات','المالية','تقنية المعلومات'],['People','Operations','Finance','Technology'])
 const roles=t(['مديرة الموارد البشرية','مدير العمليات','مديرة المالية','مدير التقنية'],['HR Director','Operations Director','Finance Director','Technology Director'])
 const jobs=t([['التوظيف','الرواتب','التدريب'],['المرافق','الصيانة','الخدمات','المخازن'],['الحسابات','الموازنة'],['الأنظمة','دعم المستخدمين']], [['Recruitment','Payroll','Learning'],['Facilities','Maintenance','Services','Stores'],['Accounting','Budgeting'],['Systems','Support']])
 teams.forEach((dept,i)=>{
  const boss=add(names[i],roles[i],dept,ceo)
  jobs[i].forEach((job,j)=>{
   const company=i===1?t('آفاق للخدمات','Horizon Services'):co
   const lead=add(t('مشرف ','Lead ')+(i+1)+'–'+(j+1),job+t(' · مشرف',' Lead'),dept,boss,company)
   for(let n=0;n<j+1;n++)add(t('موظف ','Employee ')+(records.length+1),job+t(' · أخصائي',' Specialist'),dept,lead,company)
  })
 })
 return records
}
// Build bottom-up so deep reporting chains cannot exhaust the call stack.
function analyse(data){
 const index=new Map(),kids=new Map(),heads=[],issues=[]
 for(const r of data){
  if(!r.id||!r.name)throw Error(t('الرقم والاسم مطلوبان لكل موظف.','Each row needs an ID and name.'))
  if(index.has(key(r.id)))throw Error(t('رقم مكرر · ','Duplicate ID · ')+r.id)
  index.set(key(r.id),r);kids.set(r.id,[])
 }
 for(const r of data){
  if(r.manager===''){heads.push(r);continue}
  const parent=index.get(key(r.manager))
  if(!parent){issues.push(r);continue}
  if(parent===r)throw Error(t('لا يمكن أن يكون الموظف مدير نفسه · ','Self-reporting ID · ')+r.id)
  kids.get(parent.id).push(r)
 }
 const nums=new Map(),queue=[...heads,...issues].map(r=>[r,1])
 let max=0
 for(const [r,d] of queue){
  max=Math.max(max,d)
  for(const child of kids.get(r.id))queue.push([child,d+1])
 }
 if(queue.length!==data.length)throw Error(t('حلقة في التسلسل الإداري. راجع المدير المختار.','Circular reporting line. Review manager IDs.'))
 for(const [r] of queue.reverse())nums.set(r.id,kids.get(r.id).reduce((s,c)=>s+1+nums.get(c.id),0))
 return {index,kids,heads,issues,nums,max}
}
function apply(data,target='',mode=source,edit=false){
 const result=analyse(data)
 if(edit){history.push({rows,focus,dirty});if(history.length>20)history.shift()}else history=[]
 rows=data;source=mode;dirty=edit
 ;({index:by,kids:children,heads:roots,issues:pending,nums:counts,max:depth}=result)
 focus=by.get(key(target))?.id||(roots.length===1?roots[0].id:'')
 for(const k of ['company','dept']){
  const values=[...new Set(data.map(r=>r[k==='company'?'co':'dept']).filter(Boolean))].sort()
  $(k).innerHTML=option('',k==='company'?t('كل الشركات','All companies'):t('كل الأقسام','All departments'))+values.map(v=>option(v,v)).join('')
 }
 clear();info('');draw()
}
function clear(){outline=false;review=false;page=0;$('search').value='';$('company').value='';$('dept').value=''}
const button=(id,label)=>'<button data-id="'+escape(id)+'">'+escape(label)+'</button>'
function identity(r){
 const initials=r.name.split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join('')
 const manager=by.get(key(r.manager))
 return '<span class="identity"><span class="avatar">'+escape(initials)+'</span><span><strong>'+escape(r.name)+'</strong><small>'+escape(r.job||'—')+'</small></span></span><span class="meta">'+escape([r.id,r.dept,r.co].filter(Boolean).join(' · '))+'<br>'+children.get(r.id).length+t(' مباشر · ',' direct · ')+counts.get(r.id)+t(' إجمالي',' total')+(!manager&&r.manager!==''?'<br>⚠ '+missing+(r.manager?' · '+escape(r.manager):''):'')+'</span>'
}
const act=(action,label)=>'<button data-action="'+action+'">'+label+'</button>'
// Iterative pre-order traversal, shared by the expandable directory and print.
let outline=false
const closed=new Set()
function tree(){
 const list=[],stack=[...roots,...pending].reverse().map(r=>[r,0])
 while(stack.length){
  const [r,d]=stack.pop(),kids=children.get(r.id),shut=closed.has(r.id)
  list.push('<div style="margin-inline-start:min('+d*20+'px,30%)"><span class="level">L'+(d+1)+'</span>'+
   (kids.length?'<button class="toggle" data-fold="'+escape(r.id)+'" aria-expanded="'+!shut+'" aria-label="'+escape(r.name)+'">'+(shut?'＋':'−')+'</button>':'')+
   '<button class="row" data-id="'+escape(r.id)+'">'+escape(r.name)+'<small>'+escape([r.id,r.job,r.dept,r.co].filter(Boolean).join(' · '))+'</small>'+
   (kids.length?' · '+kids.length+t(' مباشر',' direct'):'')+(r.manager!==''&&!by.has(key(r.manager))?' ⚠ '+missing:'')+'</button></div>')
  if(!shut)for(let i=kids.length-1;i>=0;i--)stack.push([kids[i],d+1])
 }
 return '<div class="tree">'+list.join('')+'</div>'
}
const viewButton=document.createElement('button')
viewButton.id='outline'
$('print').before(viewButton)
viewButton.onclick=()=>{const next=!outline;clear();outline=next;closed.clear();draw()}

function draw(){
 viewButton.setAttribute('aria-pressed',outline);viewButton.textContent=outline?t('البطاقات','Cards'):t('الهيكل الكامل','Full tree')
 $('source').textContent=source+(dirty?t(' · تعديلات غير مصدّرة',' · Unsaved edits'):'')
 $('undo').disabled=!history.length;$('save').disabled=!rows.length
 const bosses=rows.filter(r=>children.get(r.id).length).length
 $('facts').innerHTML=[[rows.length,t('الموظفون','Employees')],[bosses,t('المديرون','Managers')],[depth,t('المستويات الظاهرة','Known levels')],[bosses?((rows.length-roots.length-pending.length)/bosses).toFixed(1):'—',t('متوسط المرؤوسين','Avg. direct reports')]].map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')
 let chain=[],current=by.get(key(focus)),parent=current
 while(parent){chain.unshift(parent);parent=by.get(key(parent.manager))}
 const q=text($('search').value).toLowerCase(),co=$('company').value,dept=$('dept').value
 const listing=review||q||co||dept
 $('chain').innerHTML=button('',all)+(outline?'':listing?' / '+(review?missing:t('نتائج البحث','Directory')):chain.map(r=>' / '+button(r.id,r.name)).join(''))+(pending.length?' '+act('review','⚠ '+missing+' · '+pending.length):'')
 if(outline){$('diagram').innerHTML=tree();return}
 let list=listing?(review?pending:rows).filter(r=>(!co||r.co===co)&&(!dept||r.dept===dept)&&[r.id,r.job,r.name,r.dept].join(' ').toLowerCase().includes(q)):current?children.get(current.id):[...roots,...pending]
 let out=''
 if(current&&!listing)out='<div class="focus"><div class="person">'+identity(current)+'</div></div><div class="node-actions">'+act('add',t('＋ إضافة مرؤوس','＋ Add report'))+act('edit',t('تعديل أو نقل','Edit or move'))+act('root',t('إضافة رأس هيكل','Add top level'))+'</div>'
 else out='<p class="status">'+list.length+' '+(listing?t('نتيجة','matches'):t('عند بداية الهيكل','at the top or unassigned'))+' '+act('root',t('＋ إضافة موظف','＋ Add employee'))+'</p>'
 const branch=current&&!listing&&list.length<=4
 const slice=list.slice(page*24,page*24+24)
 if(list.length>4&&!listing&&current)out+='<p class="status">'+list.length+t(' مرؤوسًا مباشرًا',' direct reports')+'</p>'
 if(slice.length)out+='<div class="'+(branch?'branches':'directory')+'" style="--n:'+Math.min(slice.length,4)+'">'+slice.map((r,i)=>'<div class="stem"><button class="person" style="--tone:'+['#0e8479','#477baa','#ba802e','#8360a6'][i%4]+'" data-id="'+escape(r.id)+'">'+identity(r)+'</button></div>').join('')+'</div>'
 if(list.length>24)out+='<p class="status">'+(page?act('prev',t('السابق','Previous')):'')+(page+1)+' / '+Math.ceil(list.length/24)+(list.length>page*24+24?act('next',t('التالي','Next')):'')+'</p>'
 $('diagram').innerHTML=out
 $('chain').lastElementChild?.scrollIntoView && ($('chain').scrollLeft=ar?-$('chain').scrollWidth:$('chain').scrollWidth)
}
function editor(edit,manager){
 const r=edit?by.get(key(focus)):{manager}
 editing=r.id||''
 $('formtitle').textContent=edit?t('تعديل الموظف','Edit employee'):t('موظف جديد','New employee')
 $('error').textContent=''
 $('remove').hidden=!edit
 $('fields').innerHTML=fields.map((k,i)=>'<label>'+labels[i]+(k==='manager'?'<select name="manager">'+option('',top)+(r.manager!==''&&!by.has(key(r.manager))?option(r.manager||'',missing):'')+rows.filter(x=>x!==r).map(x=>option(x.id,x.name+' · '+x.id)).join('')+'</select>':'<input name="'+k+'" value="'+escape(r[k])+'" '+(i<2?'required ':'')+(edit&&i===0?'readonly':'')+'>')+'</label>').join('')
 const sel=$('form').elements.manager
 if(r.manager===null)sel.selectedIndex=1
 else sel.value=by.get(key(r.manager))?.id||r.manager
 $('editor').showModal()
}
$('form').onsubmit=e=>{
 e.preventDefault()
 const r=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,text(v)]))
 if(editing&&by.get(key(editing)).manager===null&&e.target.elements.manager.selectedIndex===1)r.manager=null
 try{apply(editing?rows.map(x=>x.id===editing?r:x):[...rows,r],r.id,source,true);$('editor').close()}
 catch(x){$('error').textContent=x.message}
}
$('cancel').onclick=()=>$('editor').close()
$('remove').onclick=()=>{
 if(children.get(editing).length){$('error').textContent=t('انقل المرؤوسين أولًا.','Move direct reports first.');return}
 if(confirm(t('حذف هذا الموظف من النسخة الحالية؟','Remove from this chart?'))){
  apply(rows.filter(x=>x.id!==editing),by.get(key(editing)).manager,source,true);$('editor').close()
 }
}
$('undo').onclick=()=>{const prev=history.pop(),saved=history;apply(prev.rows,prev.focus);history=saved;dirty=prev.dirty;draw()}
function route(e){
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-fold')){
  const id=b.dataset.fold
  if(closed.has(id))closed.delete(id);else closed.add(id)
  draw();return
 }
 if(b.hasAttribute('data-id')){clear();focus=b.dataset.id;review=false;if(!focus){$('search').value='';focus=roots.length===1?roots[0].id:'';outline=true;closed.clear()}draw()}
 else switch(b.dataset.action){
  case 'review':clear();review=true;draw();break
  case 'prev':page--;draw();break
  case 'next':page++;draw();break
  case 'add':editor(false,focus);return
  case 'root':editor(false,'');return
  case 'edit':editor(true);return
 }
 $('chain').scrollIntoView({block:'start',behavior:'instant'})
}
$('chain').onclick=$('diagram').onclick=route
$('reset').onclick=()=>{clear();focus=roots.length===1?roots[0].id:'';draw()}
for(const id of ['search','company','dept'])$(id).oninput=()=>{outline=false;review=false;page=0;draw()}
const replaceOK=()=>!dirty||confirm(t('استبدال التعديلات غير المصدّرة؟','Replace unexported changes?'))
$('blank').onclick=()=>{if(replaceOK()){apply([],'',t('هيكل جديد','New chart'));editor(false,'')}}
$('print').onclick=()=>window.print()
const excel=()=>window.XLSX?Promise.resolve(window.XLSX):new Promise((resolve,reject)=>{
 const s=document.createElement('script');s.src='/assets/vendor/xlsx-0.18.5.full.min.js';s.onload=()=>resolve(window.XLSX);s.onerror=()=>reject(Error(t('تعذر تحميل قارئ Excel','Excel reader unavailable')));document.head.append(s)
})
async function save(template){
 try{
  const X=await excel(),wb=X.utils.book_new()
  const data=template?[]:rows.map(r=>[...fields.map(k=>r[k]??''),r.manager===null?'YES':''])
  const sheet=X.utils.aoa_to_sheet([[...cols,'Manager pending'],...data])
  sheet['!cols']=[18,30,30,24,24,18,20].map(wch=>({wch}))
  X.utils.book_append_sheet(wb,sheet,'Org Chart')
  X.writeFile(wb,template?'Org-Chart-Template.xlsx':'Org-Chart.xlsx')
 }catch(e){info(e.message)}
}
$('template').onclick=()=>save(true);$('save').onclick=()=>save(false)
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
  const X=await excel(),wb=X.read(await file.arrayBuffer(),{type:'array',cellHTML:false,cellFormula:false,sheets:['Employees','Org Chart']})
  const toolkit=!wb.Sheets['Org Chart'],ws=wb.Sheets['Org Chart']||wb.Sheets.Employees
  if(!ws)throw Error(t('اختر ملف القالب أو HR Toolkit.','Use the template or HR Toolkit.'))
  const [header,...records]=X.utils.sheet_to_json(ws,{header:1,range:toolkit?7:0,raw:false,blankrows:false,defval:''})
  const columns=(header||[]).map(v=>key(text(v).split('\n')[0]))
  const col=name=>columns.indexOf(key(name))
  if(col(cols[0])<0||col(cols[1])<0||(toolkit&&col('Status')<0))throw Error(t('راجع عناوين الأعمدة.','Check sheet headers.'))
  const data=[]
  for(const row of records){
   if(toolkit&&key(row[col('Status')])!=='ACTIVE')continue
   if(!cols.some(c=>text(row[col(c)])))continue
   const r=Object.fromEntries(fields.map((k,i)=>[k,text(row[col(cols[i])])]))
   if(col('Manager ID')<0||(!r.manager&&key(row[col('Manager pending')])==='YES'))r.manager=null
   data.push(r)
  }
  if(!data.length)throw Error(t('لا توجد سجلات قابلة للاستيراد.','No eligible employees found.'))
  if(replaceOK())apply(data,'',local)
 }catch(err){info(err.message)}
}
apply(sample())
if(location.hash==='#selection'){
 apply([],'',t('بانتظار التحديد','Waiting for selection'))
 info(t('إذا لم تظهر البيانات، افتح الهيكل من لوحة القوى العاملة مجددًا.','If no data appears, reopen the chart from the dashboard.'))
}
if(location.hash==='#selection'&&window.opener){
 const from=window.opener
 const receive=e=>{
  if(e.origin!==location.origin||e.source!==from||e.data?.type!=='org-data')return
  window.removeEventListener('message',receive)
  try{if(replaceOK())apply(e.data.rows,'',t('اختيار لوحة القوى العاملة','Dashboard selection'))}catch(err){info(err.message)}
  window.history.replaceState(null,'',location.pathname);window.opener=null
 }
 window.addEventListener('message',receive)
 from.postMessage('org-ready',location.origin)
}
})()
