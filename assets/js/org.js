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
const VACANT=t('شاغر','Vacant'),vacant=r=>['شاغر','شاغرة','VACANT'].includes(key(r.name))
const TONES=['#0e8479','#477baa','#ba802e','#8360a6','#b4534b','#5d7f2f','#2f6f9f','#9a5b83','#c26a2d','#3f5f8a','#6b6f3a','#a0446a']
let depts=[]
const tone=r=>r.dept?TONES[depts.indexOf(r.dept)%TONES.length]:'#7b9299'
let rows=[],by,children,roots,pending,counts,depth,focus='',history=[],editing='',source=demo,dirty=false,page=0,review=false
const sample=()=>{
 const co=t('مجموعة الآفاق','Horizon Group')
 const records=[]
 function add(name,job,dept,manager,company=co){
  const id='E'+String(records.length+1).padStart(3,'0')
  records.push({id,name,job,dept,co:company,manager})
  return id
 }
 const ceo=add(t('ريم سالم','Reem Salem'),t('الرئيسة التنفيذية','Chief Executive Officer'),t('الإدارة التنفيذية','Executive Office'),'')
 const names=t(['سارة علي','طارق حسن','مي عمر','عادل ناصر'],['Sara Ali','Tarek Hassan','Mai Omar','Adel Nasser'])
 const teams=t(['الموارد البشرية','العمليات','المالية','تقنية المعلومات'],['People','Operations','Finance','Technology'])
 const roles=t(['مديرة الموارد البشرية','مدير العمليات','مديرة المالية','مدير التقنية'],['HR Director','Operations Director','Finance Director','Technology Director'])
 const jobs=t([['التوظيف','الرواتب','التدريب'],['المرافق','الصيانة','الخدمات','المخازن'],['الحسابات','الموازنة'],['الأنظمة','دعم المستخدمين']], [['Recruitment','Payroll','Learning'],['Facilities','Maintenance','Services','Stores'],['Accounting','Budgeting'],['Systems','Support']])
 const people=t('نورة فهد*|كريم سامي|هالة مراد*|يوسف عادل|دينا فؤاد*|ماجد خليل|لينا حداد*|سامي نبيل|رنا شريف*|بلال عثمان|حمد جاسم|أنس رضا|وليد زكي|فادي منير|سلمى رشاد*|إياد قاسم|نادر صبري|جمال توفيق|أمل يحيى*|راشد ماهر|زياد حلمي|هدى لطفي*|خالد رامي|شيماء نور*|باسم عزت|ندى صالح*|مروان سعيد|ريهام فتحي*|تامر وجدي|فرح أيمن*|علاء شوقي|منى كمال*|عمر داود','Noura Fahad|Karim Samy|Hala Murad|Youssef Adel|Dina Fouad|Majed Khalil|Lina Haddad|Sami Nabil|Rana Sherif|Bilal Osman|Hamad Jassim|Anas Reda|Walid Zaki|Fadi Mounir|Salma Rashad|Iyad Kassem|Nader Sabry|Gamal Tawfik|Amal Yehia|Rashid Maher|Ziad Helmy|Hoda Lotfy|Khaled Ramy|Shaimaa Nour|Bassem Ezzat|Nada Saleh|Marwan Saeed|Reham Fathy|Tamer Wagdy|Farah Ayman|Alaa Shawky|Mona Kamal|Omar Dawood').split('|')
 let used=0
 teams.forEach((dept,i)=>{
  const boss=add(names[i],roles[i],dept,ceo)
  jobs[i].forEach((job,j)=>{
   const company=i===1?t('آفاق للخدمات','Horizon Services'):co
   const person=(m,f,en)=>{const name=people[used++],woman=name.endsWith('*');return [name.replace('*',''),t((woman?f:m)+' '+job,job+' '+en)]}
   const lead=add(...person('مشرف','مشرفة','Lead'),dept,boss,company)
   for(let n=0;n<j+1;n++)add(...person('أخصائي','أخصائية','Specialist'),dept,lead,company)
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
  if(k==='dept')depts=[...new Set(data.map(r=>r.dept).filter(Boolean))]
  $(k).innerHTML=option('',k==='company'?t('كل الشركات','All companies'):t('كل الأقسام','All departments'))+values.map(v=>option(v,v)).join('')
 }
 clear();info('');draw()
}
function clear(){view='cards';review=false;page=0;$('search').value='';$('company').value='';$('dept').value=''}
const button=(id,label)=>'<button data-id="'+escape(id)+'">'+escape(label)+'</button>'
function identity(r){
 const open=vacant(r),initials=open?'＋':r.name.split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join(ar?' ':'')
 const manager=by.get(key(r.manager))
 return '<span class="identity"><span class="avatar">'+escape(initials)+'</span><span><strong>'+escape(open?r.job||VACANT:r.name)+'</strong><small>'+(open?'<mark>'+VACANT+'</mark>':escape(r.job||'—'))+'</small></span></span><span class="meta">'+escape([r.id,r.dept,r.co].filter(Boolean).join(' · '))+'<br>'+children.get(r.id).length+t(' مباشر · ',' direct · ')+counts.get(r.id)+t(' إجمالي',' total')+(!manager&&r.manager!==''?'<br>⚠ '+missing+(r.manager?' · '+escape(r.manager):''):'')+'</span>'
}
const act=(action,label)=>'<button data-action="'+action+'">'+label+'</button>'
// Iterative pre-order traversal, shared by the expandable directory and print.
let view='cards',level=0,zoom=0
const closed=new Set()
function tree(){
 const list=[],stack=[...roots,...pending].reverse().map(r=>[r,0])
 while(stack.length){
  const [r,d]=stack.pop(),kids=children.get(r.id),shut=closed.has(r.id)
  list.push('<div style="margin-inline-start:min('+d*20+'px,30%)"><span class="level">L'+(d+1)+'</span>'+
   (kids.length?'<button class="toggle" data-fold="'+escape(r.id)+'" aria-expanded="'+!shut+'" aria-label="'+escape(r.name)+'">'+(shut?'＋':'−')+'</button>':'')+
   '<button class="row" data-id="'+escape(r.id)+'">'+(vacant(r)?escape(r.job||VACANT)+' <mark>'+VACANT+'</mark>':escape(r.name))+'<small>'+escape([r.id,vacant(r)?'':r.job,r.dept,r.co].filter(Boolean).join(' · '))+'</small>'+
   (kids.length?' · '+kids.length+t(' مباشر',' direct'):'')+(r.manager!==''&&!by.has(key(r.manager))?' ⚠ '+missing:'')+'</button></div>')
  if(!shut)for(let i=kids.length-1;i>=0;i--)stack.push([kids[i],d+1])
 }
 return '<div class="tree">'+list.join('')+'</div>'
}
const views=[['cards',t('بطاقات','Cards')],['chart',t('مخطط','Chart')],['tree',t('قائمة','List')]]
$('views').innerHTML=views.map(([v,label])=>'<button id="view-'+v+'" data-view="'+v+'">'+label+'</button>').join('')
$('views').onclick=e=>{const v=e.target.dataset.view;if(v&&v!==view){clear();view=v;closed.clear();zoom=0;draw()}}

// Chart view. Positions come from two iterative passes, so deep reporting lines are safe.
// Teams whose members have no visible reports are stacked to keep the chart narrow.
const W=184,H=78,GX=18,GY=50,PAD=24
function layout(){
 const start=focus&&children.get(focus).length?[by.get(focus)]:[...roots,...pending]
 const nodes=[],stack=start.map(r=>({r,d:0,up:null})).reverse()
 while(stack.length){
  const n=stack.pop();n.kids=[];nodes.push(n);n.up?.kids.push(n)
  if(closed.has(n.r.id)||(level&&n.d+1>=level))continue
  const kids=children.get(n.r.id)
  for(let i=kids.length-1;i>=0;i--)stack.push({r:kids[i],d:n.d+1,up:n})
 }
 for(let i=nodes.length-1;i>=0;i--){
  const n=nodes[i];n.pile=n.kids.length>1&&n.kids.every(k=>!k.kids.length)
  n.w=!n.kids.length?W:n.pile?W+20:n.kids.reduce((s,k)=>s+k.w+GX,-GX)
 }
 let x=PAD
 for(const n of nodes)if(!n.up){n.left=x;n.y=PAD;x+=n.w+GX*2}
 for(const n of nodes){
  let at=n.left
  n.kids.forEach((k,i)=>{k.left=n.pile?n.left+20:at;k.y=n.pile?n.y+H+24+i*(H+12):n.y+H+GY;at+=k.w+GX})
 }
 for(let i=nodes.length-1;i>=0;i--){const n=nodes[i];n.x=n.kids.length&&!n.pile?(n.kids[0].x+n.kids.at(-1).x)/2:n.left}
 const width=Math.max(...nodes.map(n=>n.x+W),0)+PAD,height=Math.max(...nodes.map(n=>n.y+H),0)+PAD+14
 if(ar)for(const n of nodes)n.x=width-n.x-W
 const lines=[]
 for(const n of nodes){
  if(!n.kids.length)continue
  const y=n.y+H,c=n.x+W/2
  if(n.pile){
   const s=ar?n.x+W-10:n.x+10
   lines.push([[s,y],[s,n.kids.at(-1).y+H/2]])
   for(const k of n.kids)lines.push([[s,k.y+H/2],[ar?k.x+W:k.x,k.y+H/2]])
  }else for(const k of n.kids)lines.push([[c,y],[c,y+GY/2],[k.x+W/2,y+GY/2],[k.x+W/2,k.y]])
 }
 return {nodes,lines,width,height}
}
let plan
function fit(){
 const box=$('canvas'),whole=box.clientWidth/plan.width
 zoom=Math.min(1,Math.max(whole,innerWidth<700?.75:.35))
}
function scale(centre){
 const box=$('canvas'),sheet=$('sheet')
 sheet.style.transform='scale('+zoom+')'
 $('sizer').style.width=plan.width*zoom+'px';$('sizer').style.height=plan.height*zoom+'px'
 $('zoomed').textContent=Math.round(zoom*100)+'%'
 if(centre&&plan.nodes[0]){
  const c=(plan.nodes[0].x+W/2)*zoom,b=$('sizer').getBoundingClientRect(),o=box.getBoundingClientRect()
  box.scrollLeft+=b.left+c-o.left-box.clientWidth/2
 }
}
function chart(){
 plan=layout()
 if(!plan.nodes.length)return '<p class="status">'+act('root',t('＋ إضافة موظف','＋ Add employee'))+'</p>'
 const deep=[2,3,4,5].filter(n=>n<depth)
 return '<div class="chart-bar"><label>'+t('المستويات','Levels')+' <select id="level">'+option('0',t('الكل','All'))+deep.map(n=>option(n,n)).join('')+'</select></label>'+
  '<span class="zoom">'+act('out','−')+'<output id="zoomed"></output>'+act('in','＋')+act('fit',t('ملاءمة','Fit'))+'</span>'+
  '<span class="legend">'+(depts.length<=TONES.length?depts.map(d=>'<i style="--tone:'+tone({dept:d})+'">'+escape(d)+'</i>').join(''):'')+'</span></div>'+
  '<div id="canvas" tabindex="0" role="group" aria-label="'+t('المخطط التنظيمي','Organisation chart')+'"><div id="sizer"><div id="sheet" style="width:'+plan.width+'px;height:'+plan.height+'px">'+
  '<svg aria-hidden="true" width="'+plan.width+'" height="'+plan.height+'"><path d="'+plan.lines.map(l=>'M'+l.map(p=>p.join(' ')).join('L')).join('')+'"/></svg>'+
  plan.nodes.map(({r,x,y,d})=>{
   const kids=children.get(r.id).length
   return '<div class="node'+(vacant(r)?' open':'')+'" style="left:'+x+'px;top:'+y+'px;--tone:'+tone(r)+'"><button data-id="'+escape(r.id)+'" title="'+escape([r.name,r.job,r.dept,r.co].filter(Boolean).join(' · '))+'"><strong>'+escape(vacant(r)?r.job||VACANT:r.name)+'</strong><small>'+escape(vacant(r)?VACANT:r.job||'—')+'</small></button>'+
    (kids&&!(level&&!closed.has(r.id)&&d+1>=level)?'<button class="fold" data-fold="'+escape(r.id)+'" aria-expanded="'+!closed.has(r.id)+'" aria-label="'+escape(t('فريق ','Team of ')+r.name)+'">'+(closed.has(r.id)?'＋'+counts.get(r.id):'−')+'</button>':'')+'</div>'
  }).join('')+'</div></div></div>'
}
// Draw the same layout on a canvas so the PNG uses the page fonts.
async function picture(){
 const was=view,p=view==='chart'?plan:(closed.clear(),layout())
 const ratio=Math.min(2,12000/p.width,12000/p.height,Math.sqrt(6e7/(p.width*p.height)))
 const c=document.createElement('canvas'),g=c.getContext('2d'),face=getComputedStyle(document.querySelector('.org')).fontFamily
 c.width=p.width*ratio;c.height=p.height*ratio;g.scale(ratio,ratio)
 // A slow font host must not block the export.
 await Promise.race([Promise.allSettled(['700 15px ','400 12.5px '].map(f=>document.fonts.load(f+face,ar?'حسام':'Abc'))),new Promise(ok=>setTimeout(ok,2000))])
 g.fillStyle='#fff';g.fillRect(0,0,p.width,p.height)
 g.strokeStyle='#648d96';g.lineWidth=2
 for(const l of p.lines){g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 g.direction=ar?'rtl':'ltr';g.textAlign='center'
 const short=s=>{if(g.measureText(s).width<=W-22)return s;const a=Array.from(s);while(a.length&&g.measureText(a.join('')+'…').width>W-22)a.pop();return a.join('')+'…'}
 for(const {r,x,y} of p.nodes){
  const open=vacant(r)
  g.beginPath();g.roundRect(x,y,W,H,10);g.fillStyle=open?'#fffaf0':'#fff';g.fill()
  g.save();g.clip();g.fillStyle=tone(r);g.fillRect(x,y,W,5);g.restore()
  g.setLineDash(open?[5,4]:[]);g.strokeStyle=open?'#ba802e':'#b7cfd0';g.lineWidth=1.3;g.beginPath();g.roundRect(x,y,W,H,10);g.stroke();g.setLineDash([])
  g.fillStyle='#102c38';g.font='700 15px '+face;g.fillText(short(open?r.job||VACANT:r.name),x+W/2,y+35)
  g.fillStyle=open?'#8a5510':'#456370';g.font='400 12.5px '+face;g.fillText(short(open?VACANT:r.job||'—'),x+W/2,y+57)
 }
 const blob=await new Promise(ok=>c.toBlob(ok,'image/png'))
 if(!blob)throw Error(t('المخطط أكبر من حد الصورة. اختر مستويات أقل.','Chart too large for an image. Show fewer levels.'))
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Org-Chart.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('image').onclick=()=>picture().catch(e=>info(e.message))
let before=0
const paper=document.createElement('style')
addEventListener('beforeprint',()=>{
 if(view!=='chart'||!plan?.nodes.length)return
 before=zoom;zoom=Math.min(1,1040/plan.width,640/plan.height);scale()
 paper.textContent='@page{size:A4 landscape;margin:10mm}';document.head.append(paper)
})
addEventListener('afterprint',()=>{paper.remove();if(before){zoom=before;before=0;scale()}})

function draw(){
 const outline=view!=='cards'
 for(const [v] of views)$('view-'+v).setAttribute('aria-pressed',v===view)
 $('source').textContent=source+(dirty?t(' · تعديلات غير مصدّرة',' · Unsaved edits'):'')
 $('undo').disabled=!history.length;$('save').disabled=$('image').disabled=$('print').disabled=!rows.length
 const empty=rows.filter(vacant).length
 const bosses=rows.filter(r=>children.get(r.id).length).length
 $('facts').innerHTML=[[rows.length-empty,t('الموظفون','Employees')+(empty?' <span class="gaps">'+empty+t(' شاغر',' vacant')+'</span>':'')],[bosses,t('المديرون','Managers')],[depth,t('المستويات','Levels')],[bosses?((rows.length-roots.length-pending.length)/bosses).toFixed(1):'—',t('متوسط المرؤوسين','Avg. direct reports')]].map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')
 let chain=[],current=by.get(key(focus)),parent=current
 while(parent){chain.unshift(parent);parent=by.get(key(parent.manager))}
 const q=text($('search').value).toLowerCase(),co=$('company').value,dept=$('dept').value
 const listing=review||q||co||dept
 $('chain').innerHTML=button('',all)+(view==='tree'?'':listing?' / '+(review?missing:t('نتائج البحث','Directory')):chain.map(r=>' / '+button(r.id,vacant(r)&&r.job||r.name)).join(''))+(pending.length?' '+act('review','⚠ '+missing+' · '+pending.length):'')
 if(view==='tree'){$('diagram').innerHTML=tree();return}
 if(view==='chart'){
  const box=$('canvas'),at=box&&zoom?[box.scrollLeft,box.scrollTop]:null
  $('diagram').innerHTML=chart()
  if(!plan.nodes.length)return
  $('level').value=level<depth?level:0
  $('level').onchange=e=>{level=+e.target.value;closed.clear();zoom=0;draw()}
  if(!zoom)fit()
  scale(!at);if(at)[$('canvas').scrollLeft,$('canvas').scrollTop]=at
  return
 }
 let list=listing?(review?pending:rows).filter(r=>(!co||r.co===co)&&(!dept||r.dept===dept)&&[r.id,r.job,r.name,r.dept].join(' ').toLowerCase().includes(q)):current?children.get(current.id):[...roots,...pending]
 let out=''
 if(current&&!listing)out='<div class="focus"><div class="person">'+identity(current)+'</div></div><div class="node-actions">'+act('add',t('＋ إضافة مرؤوس','＋ Add report'))+act('edit',t('تعديل أو نقل','Edit or move'))+act('root',t('إضافة رأس هيكل','Add top level'))+'</div>'
 else out='<p class="status">'+list.length+' '+(listing?t('نتيجة','matches'):t('عند بداية الهيكل','at the top or unassigned'))+' '+act('root',t('＋ إضافة موظف','＋ Add employee'))+'</p>'
 const branch=current&&!listing&&list.length<=4
 const slice=list.slice(page*24,page*24+24)
 if(list.length>4&&!listing&&current)out+='<p class="status">'+list.length+t(' مرؤوسًا مباشرًا',' direct reports')+'</p>'
 if(slice.length)out+='<div class="'+(branch?'branches':'directory')+'" style="--n:'+Math.min(slice.length,4)+'">'+slice.map(r=>'<div class="stem"><button class="person'+(vacant(r)?' open':'')+'" style="--tone:'+tone(r)+'" data-id="'+escape(r.id)+'">'+identity(r)+'</button></div>').join('')+'</div>'
 if(list.length>24)out+='<p class="status">'+(page?act('prev',t('السابق','Previous')):'')+(page+1)+' / '+Math.ceil(list.length/24)+(list.length>page*24+24?act('next',t('التالي','Next')):'')+'</p>'
 $('diagram').innerHTML=out
 $('chain').lastElementChild?.scrollIntoView && ($('chain').scrollLeft=ar?-$('chain').scrollWidth:$('chain').scrollWidth)
}
function nextId(){
 const last=rows.map(r=>/^(.*?)(\d+)$/.exec(r.id)).filter(Boolean).pop()
 if(!last)return rows.length?'':'E001'
 let n=+last[2],id
 do id=last[1]+String(++n).padStart(last[2].length,'0');while(by.has(key(id)))
 return id
}
function editor(edit,manager){
 const r=edit?by.get(key(focus)):{manager,id:nextId(),co:by.get(key(manager))?.co,dept:by.get(key(manager))?.dept}
 editing=edit?r.id:''
 $('formtitle').textContent=edit?t('تعديل الموظف','Edit employee'):t('موظف جديد','New employee')
 $('error').textContent=''
 $('remove').hidden=!edit
 $('fields').innerHTML=fields.map((k,i)=>'<label>'+labels[i]+(k==='manager'?'<select name="manager">'+option('',top)+(r.manager!==''&&!by.has(key(r.manager))?option(r.manager||'',missing):'')+rows.filter(x=>x!==r).map(x=>option(x.id,(vacant(x)?x.job+' ('+VACANT+')':x.name)+' · '+x.id)).join('')+'</select>':'<input name="'+k+'" value="'+escape(r[k])+'" '+(i<2?'required ':'')+(edit&&i===0?'readonly ':'')+(k==='co'||k==='dept'?'list="list-'+k+'" ':'')+'autocomplete="off">')+'</label>'+(k==='name'?'<label class="check"><input type="checkbox" id="gap">'+t('وظيفة شاغرة','Vacant position')+'</label>':'')).join('')+['co','dept'].map(k=>'<datalist id="list-'+k+'">'+[...new Set(rows.map(x=>x[k]).filter(Boolean))].map(v=>'<option value="'+escape(v)+'">').join('')+'</datalist>').join('')
 const name=$('form').elements.name,gap=$('gap')
 gap.checked=vacant(r);name.readOnly=gap.checked
 gap.onchange=()=>{name.value=gap.checked?VACANT:'';name.readOnly=gap.checked;if(!gap.checked)name.focus()}
 const sel=$('form').elements.manager
 if(r.manager===null)sel.selectedIndex=1
 else sel.value=by.get(key(r.manager))?.id||r.manager
 $('editor').showModal()
 name.focus()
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
  draw()
  const again=[...document.querySelectorAll('[data-fold]')].find(x=>x.dataset.fold===id)
  again?.focus({preventScroll:true});return
 }
 if(b.hasAttribute('data-id')){
  const stay=view==='chart'&&b.parentNode.id==='chain'
  clear();focus=b.dataset.id
  if(stay){view='chart';zoom=0}
  else if(!focus){focus=roots.length===1?roots[0].id:'';view='tree';closed.clear()}
  draw();if(stay)return
 }
 else switch(b.dataset.action){
  case 'review':clear();review=true;draw();break
  case 'prev':page--;draw();break
  case 'next':page++;draw();break
  case 'in':zoom=Math.min(1.6,zoom+.15);scale();return
  case 'out':zoom=Math.max(.2,zoom-.15);scale();return
  case 'fit':fit();scale(true);return
  case 'add':editor(false,focus);return
  case 'root':editor(false,'');return
  case 'edit':editor(true);return
 }
 $('chain').scrollIntoView({block:'start',behavior:'instant'})
}
$('chain').onclick=$('diagram').onclick=route
$('reset').onclick=()=>{clear();focus=roots.length===1?roots[0].id:'';draw()}
for(const id of ['search','company','dept'])$(id).oninput=()=>{view='cards';review=false;page=0;draw()}
const replaceOK=()=>!dirty||confirm(t('استبدال التعديلات غير المصدّرة؟','Replace unexported changes?'))
const files='/assets/templates/org/Org-Chart-',lang=ar?'AR':'EN'
let starters
async function gallery(){
 $('start').showModal();$('start').scrollTop=0
 if(starters)return
 const tile=(k,name,about,count)=>'<li><h3>'+escape(name)+'</h3><p>'+escape(about)+'</p>'+(count?'<small>'+count+t(' وظيفة',' positions')+'</small>':'')+'<div class="actions"><button data-start="'+k+'">'+(count?t('استخدم القالب','Use template'):t('ابدأ فارغًا','Start blank'))+'</button><a download href="'+files+k[0].toUpperCase()+k.slice(1)+'-'+lang+'.xlsx">Excel ↓</a></div></li>'
 const blank=tile('blank',t('هيكل فارغ','Blank chart'),t('أضف الوظائف هنا، أو املأ ملف Excel ثم استورده.','Add positions here, or fill in the Excel file and import it.'))
 $('templates').innerHTML=blank
 try{
  const res=await fetch('/assets/templates/org/starters.json');if(!res.ok)throw 0
  starters=await res.json()
  $('templates').innerHTML=blank+starters.map(s=>tile(s.key,s.name[t('ar','en')],s.about[t('ar','en')],s.rows.length)).join('')
 }catch{$('templates').innerHTML=blank+'<li><p>'+t('تعذر تحميل القوالب الجاهزة. أعد المحاولة لاحقًا.','Ready-made templates did not load. Try again later.')+'</p></li>'}
}
$('blank').onclick=gallery
$('shut').onclick=()=>$('start').close()
$('templates').onclick=e=>{
 const k=e.target.dataset.start;if(!k||!replaceOK())return
 $('start').close()
 if(k==='blank'){apply([],'',t('هيكل جديد','New chart'));editor(false,'');return}
 const s=starters.find(x=>x.key===k),i=ar?0:1
 apply(s.rows.map(r=>({id:r.id,name:VACANT,job:r.job[i],co:r.co[i],dept:r.dept[i],manager:r.manager})),'',s.name[t('ar','en')])
 view='chart';zoom=0;draw()
}
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()})
$('print').onclick=()=>window.print()
const excel=()=>window.XLSX?Promise.resolve(window.XLSX):new Promise((resolve,reject)=>{
 const s=document.createElement('script');s.integrity='sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';s.src='/assets/vendor/xlsx-0.20.3.full.min.js?v=127c98d3f1921d01';s.onload=()=>resolve(window.XLSX);s.onerror=()=>reject(Error(t('تعذر تحميل قارئ Excel','Excel reader unavailable')));document.head.append(s)
})
async function save(){
 try{
  const X=await excel(),wb=X.utils.book_new()
  const heads=[...cols,'Manager pending'].map((c,i)=>ar?c+'\n'+[...labels.slice(0,5),'رقم المدير','بانتظار تحديد المدير'][i]:c)
  const sheet=X.utils.aoa_to_sheet([heads,...rows.map(r=>[...fields.map(k=>r[k]??''),r.manager===null?'YES':''])])
  sheet['!cols']=[18,30,34,24,26,18,20].map(wch=>({wch}))
  sheet['!rows']=[{hpt:ar?34:20}]
  sheet['!autofilter']={ref:sheet['!ref']}
  wb.Workbook={Views:[{RTL:ar}]}
  X.utils.book_append_sheet(wb,sheet,'Org Chart')
  X.writeFile(wb,'Org-Chart.xlsx')
  dirty=false;draw()
 }catch(e){info(e.message)}
}
$('save').onclick=save
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
  const X=await excel(),wb=await BookGuard.run('/assets/js/book-reader.js',file,buf=>({buf,kind:'org'}))
  const toolkit=!wb.Sheets['Org Chart'],ws=wb.Sheets['Org Chart']||wb.Sheets.Employees
  if(!ws)throw Error(t('اختر ملف القالب أو HR Toolkit.','Use the template or HR Toolkit.'))
  const [header,...records]=X.utils.sheet_to_json(ws,{header:1,range:toolkit?7:0,raw:false,blankrows:true,defval:''})
  const columns=(header||[]).map(v=>key(text(v).split('\n')[0]))
  const col=name=>columns.indexOf(key(name))
  if(col(cols[0])<0||col(cols[1])<0||(toolkit&&col('Status')<0))throw Error(t('راجع عناوين الأعمدة.','Check sheet headers.'))
  const data=[],faults=[],seen=new Map(),first=(toolkit?8:1)+1
  for(const [n,row] of records.entries()){
   if(toolkit&&key(row[col('Status')])!=='ACTIVE')continue
   if(!cols.some(c=>text(row[col(c)])))continue
   const r=Object.fromEntries(fields.map((k,i)=>[k,text(row[col(cols[i])])]))
   if(col('Manager ID')<0||(!r.manager&&key(row[col('Manager pending')])==='YES'))r.manager=null
   const at=t('صف ','Row ')+(n+first)+' · '
   if(!r.id)faults.push(at+t('رقم الموظف ناقص','missing employee ID'))
   else if(!r.name)faults.push(at+t('الاسم ناقص','missing name'))
   else if(seen.has(key(r.id)))faults.push(at+t('الرقم '+r.id+' مكرر في صف ','ID '+r.id+' repeats row ')+seen.get(key(r.id)))
   else seen.set(key(r.id),n+first)
   if(r.id&&r.manager&&key(r.id)===key(r.manager))faults.push(at+t('الموظف مدير نفسه','employee reports to self'))
   data.push(r)
  }
  if(faults.length)throw Error(t('صحّح الملف ثم أعد استيراده:','Fix the file, then import it again:')+'\n'+faults.slice(0,8).join('\n')+(faults.length>8?'\n'+t('وملاحظات أخرى: ','More issues: ')+(faults.length-8):''))
  if(!data.length)throw Error(t('لا توجد سجلات قابلة للاستيراد.','No eligible employees found.'))
  if(replaceOK())apply(data,'',local)
  }catch(err){info(err.message==='bookLimit'?t('اختر ملف XLSX عاديًا حتى 20 ميجابايت بحجم بيانات أقل.','Use a standard XLSX up to 20 MB with fewer rows or smaller sheets.'):err.message)}
}
apply(sample())
if(location.hash==='#templates')gallery().then(()=>{$('start').scrollTop=0;window.history.replaceState(null,'',location.pathname)})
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
