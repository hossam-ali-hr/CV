/* Animated workforce dashboard. Reads WorkforceSample, or an HR Toolkit workbook opened in the browser. */
(()=>{
'use strict';
const root=document.getElementById('workforce');if(!root)return;
const $=i=>document.getElementById('wf-'+i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lang=document.documentElement.lang==='ar'?'ar':'en';
let tab='people',co='',path=[],who=null,D,M,hover=null,touring=0;
const L=(a,e)=>lang==='ar'?a:e;
const nf=(n,d=0)=>(n<0?'\u200e':'')+new Intl.NumberFormat('en-US',{maximumFractionDigits:d}).format(n);
const short=n=>Math.abs(n)>=1e6?nf(n/1e6,2)+L(' مليون','M'):Math.abs(n)>=1e4?nf(n/1e3,0)+L(' ألف','K'):nf(n);
const pct=(a,b)=>b?nf(a/b*100,1)+'%':'—';
const day=864e5,add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const dm=d=>d?String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear():'';
const mon=d=>new Intl.DateTimeFormat(lang==='ar'?'ar-EG-u-nu-latn':'en-GB',{month:'short'}).format(d);
const sum=(a,f)=>a.reduce((t,x)=>t+(f(x)||0),0);
const group=(a,f)=>{const m=new Map;for(const x of a){const k=f(x)||'—';m.has(k)?m.get(k).push(x):m.set(k,[x])}return [...m].sort((p,q)=>q[1].length-p[1].length)};
const TR={Expired:'منتهي',Urgent:'عاجل، خلال 30 يوم',Plan:'من 31 إلى 90 يومًا',Valid:'ساري',Annual:'سنوية',Sick:'مرضية',Casual:'عارضة',Unpaid:'بدون أجر',Maternity:'أمومة',Hajj:'حج',Compassionate:'عزاء','Work injury':'إصابة عمل',QID:'الإقامة',Passport:'جواز السفر','Health card':'البطاقة الصحية','Work permit':'تصريح العمل','Employment contract':'عقد العمل','Driving licence':'رخصة القيادة','Food handler card':'بطاقة متداولي الأغذية','Commercial registration':'السجل التجاري','Trade licence':'الرخصة التجارية',Insurance:'التأمين','HR and Admin':'الموارد البشرية والإدارة',Finance:'المالية',Operations:'التشغيل',Facilities:'المرافق',Hospitality:'الضيافة',Sales:'المبيعات',IT:'تقنية المعلومات',Active:'نشط',Left:'ترك العمل',Upcoming:'لم يبدأ'};
const EN={Urgent:'Urgent, within 30 days',Plan:'31–90 days'};
const tr=s=>lang==='ar'?TR[s]||s:EN[s]||s;

/* workbook */
const num=v=>typeof v==='number'?v:0,sd=v=>typeof v==='number'&&v>1000?new Date(1899,11,30+Math.floor(v)):null,key=v=>String(v??'').trim();
function fromBook(X,wb){
 const rows=(n,need)=>{const ws=wb.Sheets[n];if(!ws){if(need)throw Error('sheet:'+n);return[]}
  const a=X.utils.sheet_to_json(ws,{header:1,raw:true,defval:null,range:7,blankrows:false}),h=(a[0]||[]).map(x=>String(x??'').split('\n')[0].trim());
  return a.slice(1).map(r=>{const o={};h.forEach((k,i)=>{if(k&&!(k in o))o[k]=r[i]});return o})};
 const er=rows('Employees',1).filter(r=>key(r['Employee ID']));if(!er.length)throw Error('empty');
 const ent=new Map(rows('Entitlements').map(r=>[key(r['Employee ID']),r]));
 const emps=er.map(r=>{const id=key(r['Employee ID']),x=ent.get(id)||{};return{id,basic:r['Basic QAR'],gross:r['Gross QAR'],grade:key(r.Grade),name:key(r.Name)||id,co:key(r.Company),dept:key(r.Department),job:key(r['Job title']),join:sd(r['Join date']),exit:sd(r['Last working day']),stat:key(r.Status),yrs:num(r['Service years']),bal:num(x['Leave balance']),lq:num(x['Leave value QAR']),eos:num(x['Gratuity QAR']),tk:num(x['Ticket value QAR'])}});
 if(emps.some(e=>!e.stat||!e.join))throw Error('calc');
 const unique=(rows)=>new Set(rows.map(x=>x.id.toUpperCase())).size===rows.length
 if(!unique(emps))throw Error('duplicate');
 const by=new Map(emps.map(e=>[e.id,e]));
 const leaves=rows('Leave').filter(r=>key(r.Status)==='Approved'&&sd(r['First day'])&&sd(r['Last day'])).map(r=>({id:key(r['Employee ID']),type:key(r['Leave type']),start:sd(r['First day']),end:sd(r['Last day'])})).filter(l=>by.has(l.id));
 const docs=rows('Documents').filter(r=>['Expired','Urgent','Plan','Valid'].includes(key(r.Alert))).map(r=>{const id=key(r['Employee ID']);return{id,name:by.get(id)?.name||L('مستند شركة','Company document'),co:key(r.Company)||by.get(id)?.co||key(r['Company, if no ID']),dept:by.get(id)?.dept,type:key(r.Document),exp:sd(r['Expiry date']),left:num(r['Days left']),own:key(r.Owner),alert:key(r.Alert)}});
 const payRows=rows('Payroll Run').filter(r=>key(r['Employee ID']))
 if(payRows.some(r=>!Number.isFinite(r['Net pay QAR'])))throw Error('calc')
 const pay=payRows.map(r=>({id:key(r['Employee ID']),co:key(r.Company),dept:by.get(key(r['Employee ID']))?.dept,bas:num(r['Basic QAR']),alw:num(r['Allowances QAR']),ot:num(r['Overtime QAR']),cut:num(r['Absence cut QAR'])+num(r['Leave cut QAR']),adj:num(r['Other adjustments QAR']),net:num(r['Net pay QAR'])}));
 if(!unique(pay))throw Error('duplicate')
 for(const p of pay){
  if(!by.has(p.id)||by.get(p.id).co!==p.co||Math.abs(p.bas+p.alw+p.ot-p.cut+p.adj-p.net)>.00501)throw Error('pay')
 }
 const budget={},ls=X.utils.sheet_to_json(wb.Sheets.Lists||{},{header:1,raw:true,defval:null,range:7});for(const r of ls.slice(1,21)){const c=r.find(x=>x!=null&&x!=='');const i=r.indexOf(c);if(typeof c==='string'&&typeof r[i+1]==='number')budget[c.trim()]=r[i+1]}
 let asof=null;for(const r of X.utils.sheet_to_json(wb.Sheets.Settings||{},{header:1,raw:true,defval:null})){const i=r.findIndex(x=>typeof x==='string'&&x.startsWith('Report date in use'));if(i>=0)asof=sd(r[i+1])}
 if(!asof)throw Error('calc');return{asof,emps,leaves,docs,pay,budget,month:sd(wb.Sheets['Payroll Run']?.C7?.v)}
}

/* model: a tree of nodes, each keeps the rows and people behind it */
const TABS=[['people','العدد','Headcount'],['pay','الرواتب','Payroll'],['docs','المستندات','Documents'],['leave','الإجازات','Leave'],['owed','الالتزامات','Liabilities']];
const nm=e=>lang==='en'&&e.nameEn||e.name;
const ids=a=>new Set(a.map(x=>x.id));
function capped(g){if(g.length<=8)return g;const r=g.slice(7).flatMap(x=>x[1]);return[...g.slice(0,7),[L('أخرى','Other'),r]]}
function build(){
 const inC=x=>!co||x.co===co,E=D.emps.filter(inC),A=E.filter(e=>e.stat==='Active'),dim=co?'dept':'co',dim2=co?'job':'dept',y=D.asof.getFullYear();
 const ov=(l,a,b)=>Math.max(0,Math.round((Math.min(l.end,b)-Math.max(l.start,a))/day)+1);
 const byId=new Map(D.emps.map(e=>[e.id,e]));
 const split=(rows,f,val,opt={})=>capped(group(rows,f)).map(([k,r])=>({k,name:tr(k),rows:r,v:val(r),ids:ids(r),...opt})).filter(n=>n.v).sort((a,b)=>b.v-a.v);
 const m={E,A,byId,y,ov,dim};let root;
 if(tab==='people'){const val=r=>r.filter(e=>e.stat==='Active').length;
  root={name:co||L('كل الشركات','All companies'),rows:E,v:A.length,unit:L('موظف نشط','active employees'),ids:ids(A)};
  root.kids=split(E,e=>e[dim],val);root.kids.forEach(n=>{n.ids=ids(n.rows.filter(e=>e.stat==='Active'));if(!co&&D.budget[n.k])n.bud=D.budget[n.k];n.kids=split(n.rows,e=>e[dim2],val);n.kids.forEach(q=>q.ids=ids(q.rows.filter(e=>e.stat==='Active')))});
  const bud=co?D.budget[co]||0:sum(Object.values(D.budget),x=>x);root.bud=bud;const g=bud-A.length;
  m.title=bud?g>0?L(`${nf(A.length)} موظف نشط، أقل من العدد المعتمد بـ ${nf(g)}`,`${nf(A.length)} active staff, ${nf(g)} below plan`):g<0?L(`${nf(A.length)} موظف نشط، أعلى من العدد المعتمد بـ ${nf(-g)}`,`${nf(A.length)} active staff, ${nf(-g)} above plan`):L(`${nf(A.length)} موظف نشط، مطابق للعدد المعتمد`,`${nf(A.length)} active staff, on plan`):L(`${nf(A.length)} موظف نشط`,`${nf(A.length)} active staff`)}
 if(tab==='pay'||tab==='owed'){const P=tab==='pay'?D.pay.filter(inC):A,F=tab==='pay'?[['bas','الأساسي','Basic pay'],['alw','البدلات','Allowances'],['ot','الإضافي','Overtime'],['cut','خصم الغياب والإجازات','Absence and leave cuts',-1],['adj','تسويات أخرى','Other adjustments']]:[['eos','مكافأة نهاية الخدمة','End-of-service gratuity'],['lq','رصيد الإجازات','Unused leave'],['tk','تذاكر السفر','Air tickets']];
  const tot=tab==='pay'?sum(P,p=>p.net):sum(P,e=>e.eos+e.lq+e.tk);
  root={name:tab==='pay'?L('صافي الرواتب','Net payroll'):L('إجمالي الالتزامات','Total liability'),rows:P,v:tot,unit:tab==='pay'?L('ريال، '+(D.month?mon(D.month)+' '+D.month.getFullYear():''),'QAR, '+(D.month?mon(D.month)+' '+D.month.getFullYear():'')):L('ريال مستحق للموظفين','QAR owed to staff'),ids:ids(P),money:1,f:tab==='pay'?p=>p.net:e=>e.eos+e.lq+e.tk};
  root.kids=F.map(([k,a,e,sg=1])=>{const f=p=>sg*p[k],r=P.filter(p=>p[k]);return{k,name:L(a,e),rows:r,v:sum(r,f),ids:ids(r),money:1,f,neg:sg<0,kids:split(r,p=>p[dim],q=>sum(q,f),{money:1,f,neg:sg<0})}}).filter(n=>n.v);
  const ot=sum(P,p=>p.ot),top=root.kids.slice().sort((a,b)=>b.v-a.v)[0];
  m.title=tab==='pay'?L(`صافي الرواتب ${nf(tot,2)} ريال، والإضافي ${pct(ot,tot)} منها`,`Net payroll is QAR ${nf(tot,2)}; overtime is ${pct(ot,tot)} of it`):top?L(`${nf(tot,2)} ريال مستحقة للموظفين، ${pct(top.v,tot)} منها ${top.name}`,`QAR ${nf(tot,2)} owed to staff, ${pct(top.v,tot)} of it ${top.name.toLowerCase()}`):L('لا توجد التزامات','Nothing owed')}
 if(tab==='docs'){const Q=D.docs.filter(inC),ord=['Expired','Urgent','Plan','Valid'],c=k=>Q.filter(d=>d.alert===k);
  root={name:L('كل المستندات','All documents'),rows:Q,v:Q.length,unit:L('مستند تحت المتابعة','documents tracked'),ids:ids(Q)};
  root.kids=ord.map(k=>({k,name:tr(k),rows:c(k),v:c(k).length,ids:ids(c(k)),tone:{Expired:'--hot',Urgent:'--warn',Plan:'--mute',Valid:'--ok'}[k],kids:split(c(k),d=>d.type,r=>r.length)})).filter(n=>n.v);
  m.title=L(`${nf(c('Expired').length)} مستند منتهي و${nf(c('Urgent').length)} تنتهي خلال 30 يوم`,`${nf(c('Expired').length)} documents expired, ${nf(c('Urgent').length)} due within 30 days`)}
 if(tab==='leave'){const a=new Date(y,0,1),b=new Date(y,11,31),Q=D.leaves.filter(l=>inC(byId.get(l.id))&&byId.get(l.id).stat==='Active'&&ov(l,a,b)>0),v=r=>sum(r,l=>ov(l,a,b)),now=Q.filter(l=>l.start<=D.asof&&l.end>=D.asof);
  m.now=now;root={name:L('كل الإجازات','All leave'),rows:Q,v:v(Q),unit:L('يوم إجازة معتمد في '+y,'approved leave days in '+y),ids:ids(now)};
  root.kids=split(Q,l=>l.type,v);root.kids.forEach(n=>n.kids=split(n.rows,l=>byId.get(l.id)[dim],v));
  m.title=L(`${nf(ids(now).size)} في إجازة اليوم، و${nf(root.v)} يوم إجازة خلال ${y}`,`${nf(ids(now).size)} on leave today, ${nf(root.v)} leave days in ${y}`)}
 root.kids=root.kids.slice(0,8);M={...m,root}
}
const cur=()=>{let n=M.root,o=[n];for(const k of path){n=n.kids?.find(x=>x.k===k);if(!n)break;o.push(n)}return o};
const val=n=>n.money?short(n.v):nf(n.v);

/* cards */
function cards(el,list,lvl,parent){
 const top=Math.max(...list.map(n=>Math.abs(n.v)),1);
 el.innerHTML=list.map((n,i)=>{const r=n.bud?n.v/n.bud:Math.abs(n.v)/(Math.abs(parent.v)||1),w=n.bud?Math.min(100,r*100):Math.abs(n.v)/top*100;
  return`<button class="node" data-l="${lvl}" data-k="${esc(n.k)}" aria-pressed="${path[lvl]===n.k}" style="--i:${i};--w:${w}%;${n.tone?`--c:var(${n.tone})`:''}"><span>${esc(n.name)}</span><b>${val(n)}</b><em>${n.bud?L('من ','of ')+nf(n.bud):pct(n.v,parent.v)}</em><i></i></button>`}).join('')}

/* side panel */
const colsH=(t,a)=>{if(!a.some(x=>x[1]))return'';const m=Math.max(...a.map(x=>x[1]),1);return`<div><p class="sub">${t}</p><div class="cols">${a.map(([l,v,full],i)=>`<div data-tip="${esc((full||l)+': '+nf(v))}" style="--i:${i}"><u style="--h:${v/m*100}%"></u>${esc(l)}</div>`).join('')}</div></div>`};
const rowsH=(t,a,f)=>{const m=Math.max(...a.map(x=>Math.abs(x[1])),1);return`<div><p class="sub" style="margin-bottom:8px">${t}</p>${a.slice(0,8).map(([l,v])=>`<div class="bar" style="--w:${Math.abs(v)/m*100}%"><span>${esc(l)}</span><b>${f(v)}</b><i></i></div>`).join('')}</div>`};
const dlH=a=>`<dl>${a.map(([k,v,c])=>`<div><dt>${k}</dt><dd class="${c||''}">${v}</dd></div>`).join('')}</dl>`;
const li=(id,a,b,c,cl)=>`<li><button data-id="${esc(id)}"><span>${esc(a)}<small>${esc(b)}</small></span><em class="${cl||''}">${esc(c)}</em></button></li>`;
const list=(t,a)=>a.length?`<div><p class="sub">${t}</p><ul class="list">${a.join('')}</ul></div>`:'';
const cls={Expired:'bad',Urgent:'wrn',Valid:'good'};
const left=d=>d.left<0?L(`متأخر ${nf(-d.left)} يوم`,`${nf(-d.left)} days late`):L(`باقي ${nf(d.left)} يوم`,`${nf(d.left)} days left`);
function side(){
 const p=cur(),n=p[p.length-1],R=n.rows,h=(s='')=>`<div><p class="sub">${esc(p.slice(0,-1).map(x=>x.name).join(L('، ',', '))||L('الصورة الكاملة','Full picture'))}</p><h2>${esc(n.name)}</h2><p class="big">${val(n)}</p><p class="sub">${s||esc(M.root.unit)}</p></div>`;
 if(who){const e=M.byId.get(who);if(e){const ds=D.docs.filter(d=>d.id===who).sort((a,b)=>a.exp-b.exp),nl=D.leaves.filter(l=>l.id===who&&l.end>=D.asof).sort((a,b)=>a.start-b.start)[0];
  $('side').innerHTML=`<div><p class="sub">${esc(e.id)}</p><h2>${esc(nm(e))}</h2><p class="sub">${esc(e.job)}${L('، ',', ')}${esc(tr(e.dept))}</p></div>`+dlH([[L('الشركة','Company'),esc(e.co)],[L('الحالة','Status'),esc(tr(e.stat))],[L('تاريخ التعيين','Joined'),dm(e.join)],[L('سنوات الخدمة','Service years'),nf(e.yrs,1)],[L('رصيد الإجازة','Leave balance'),nf(e.bal,1)+L(' يوم',' days')],[L('الإجازة القادمة أو الحالية','Current or next leave'),nl?dm(nl.start):L('لا يوجد','None')]])+list(L('المستندات','Documents'),ds.map(d=>li(who,tr(d.type),dm(d.exp),left(d),cls[d.alert])))+`<button class="node" id="wf-back" style="--i:0;--w:0%"><span>${L('رجوع للمؤشر','Back to the figure')}</span></button>`;return}}
 let out='';const months=[...Array(12)].map((_,i)=>new Date(D.asof.getFullYear(),D.asof.getMonth()-11+i,1)),mEnd=d=>new Date(Math.min(new Date(d.getFullYear(),d.getMonth()+1,0),D.asof)),f=d=>mon(d)+' '+d.getFullYear();
 const lab=d=>lang==='ar'?String(d.getMonth()+1):mon(d)[0];
 if(tab==='people'){const at=d=>R.filter(e=>e.join&&e.join<=d&&(!e.exit||e.exit>=d)).length,st=new Date(D.asof.getFullYear()-1,D.asof.getMonth(),D.asof.getDate()),j=R.filter(e=>e.join>st&&e.join<=D.asof).length,x=R.filter(e=>e.exit&&e.exit>=st&&e.exit<D.asof).length,av=(at(st)+at(D.asof))/2;
  out=h()+dlH([...(n.bud?[[L('العدد المعتمد','Approved'),nf(n.bud)],[L('الفرق','Difference'),(n.v-n.bud>0?'+':'')+nf(n.v-n.bud),n.v-n.bud?'wrn':'good']]:[]),[L('تعيينات 12 شهر','Joined, 12 months'),nf(j)],[L('ترك العمل 12 شهر','Left, 12 months'),nf(x)],[L('معدل الدوران','Turnover'),pct(x,av)],[L('متوسط الخدمة','Average service'),nf(sum(R.filter(e=>e.stat==='Active'),e=>e.yrs)/(n.v||1),1)+L(' سنة',' years')]])+colsH(L('العدد آخر كل شهر','Headcount at each month end'),months.map(d=>[lab(d),at(mEnd(d)),f(d)]))+(path.length>1?list(L('الموظفون','People'),R.filter(e=>e.stat==='Active').slice(0,60).map(e=>li(e.id,nm(e),e.job,nf(e.yrs,1)+L(' سنة',' yrs')))):'')}
 if(tab==='pay'||tab==='owed'){const g=(k)=>capped(group(R,k)).map(([a,r])=>[tr(a),sum(r,n.f)]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])),lv=path.length>1?(M.dim==='co'?'dept':'job'):M.dim,gg=e=>lv==='job'?M.byId.get(e.id)?.job:e[lv];
  out=h()+dlH([[L('موظفون','People'),nf(n.ids.size)],[L('متوسط الفرد','Average each'),short(n.v/(n.ids.size||1))],[L('من الإجمالي','Share of total'),pct(n.v,M.root.v)],tab==='pay'?[L('الإضافي','Overtime'),short(sum(R,p=>p.ot))]:[L('تجاوزوا 5 سنوات','Over 5 years'),nf(R.filter(e=>e.yrs>=5).length)]])+rowsH(L('التوزيع حسب ','Split by ')+(lv==='co'?L('الشركة','company'):lv==='dept'?L('القسم','department'):L('الوظيفة','job')),g(gg),short)}
 if(tab==='docs'){const nx=[...Array(12)].map((_,i)=>new Date(D.asof.getFullYear(),D.asof.getMonth()+i,1)),c=k=>R.filter(d=>d.alert===k).length;
  out=h()+dlH([[L('منتهي','Expired'),nf(c('Expired')),c('Expired')?'bad':''],[L('خلال 30 يوم','Within 30 days'),nf(c('Urgent')),c('Urgent')?'wrn':''],[L('من 31 إلى 90 يومًا','31–90 days'),nf(c('Plan'))],[L('أصحابها','Holders'),nf(n.ids.size)]])+colsH(L('مواعيد الانتهاء القادمة بالشهر','Coming expiries by month'),nx.map(d=>[lab(d),R.filter(x=>x.exp>=D.asof&&x.exp.getFullYear()===d.getFullYear()&&x.exp.getMonth()===d.getMonth()).length,f(d)]))+list(L('الأقرب أولا','Soonest first'),R.slice().sort((a,b)=>a.exp-b.exp).slice(0,60).map(d=>li(d.id,lang==='en'&&M.byId.get(d.id)?nm(M.byId.get(d.id)):d.name,tr(d.type)+L('، ',', ')+dm(d.exp),left(d),cls[d.alert])))}
 if(tab==='leave'){const now=R.filter(l=>l.start<=D.asof&&l.end>=D.asof),soon=D.leaves.filter(l=>l.start>D.asof&&l.start<=add(D.asof,30)&&M.byId.get(l.id)?.stat==='Active'&&(!co||M.byId.get(l.id).co===co)&&(!path[0]||(p[1]?.rows.some(r=>r.type===l.type)))&&(!path[1]||p[2]?.rows.some(r=>M.byId.get(r.id)[M.dim]===M.byId.get(l.id)[M.dim]))),ms=[...Array(12)].map((_,i)=>new Date(M.y,i,1)),bm=ms.map(d=>[lab(d),sum(R,l=>M.ov(l,d,new Date(M.y,d.getMonth()+1,0))),f(d)]),pk=bm.reduce((a,b)=>b[1]>a[1]?b:a);
  out=h()+dlH([[L('في إجازة اليوم','Away today'),nf(ids(now).size)],[L('تبدأ خلال 30 يوم','Starting in 30 days'),nf(soon.length)],[L('عدد الموظفين','People'),nf(ids(R).size)],[L('أعلى شهر','Peak month'),esc(pk[2].replace(/ \d+$/,''))]])+colsH(L('أيام الإجازة بالشهر','Leave days by month'),bm)+list(L('الحالية والقادمة','Away now and next'),[...now,...soon].sort((a,b)=>a.end-b.end).slice(0,60).map(l=>li(l.id,nm(M.byId.get(l.id)),tr(l.type),l.start<=D.asof?L('يعود ','Back ')+dm(add(l.end,1)):L('من ','From ')+dm(l.start))))}
 $('side').innerHTML=out;
}

/* dial */
const cv=$('cv'),cx=cv.getContext('2d');let dots=[],arcs=[],W=0,t0=performance.now(),lit=new Set,mouse=null;
function layout(){
 const P=M.A.slice().sort((a,b)=>a.co.localeCompare(b.co)||a.dept.localeCompare(b.dept)),N=P.length;dots=[];arcs=[];if(!N)return;
 const r0=.5,r1=.93,rings=Math.max(2,Math.min(12,Math.round(Math.sqrt(N*.43/(Math.PI*1.43))*1.0))),rs=[...Array(rings)].map((_,i)=>r0+(r1-r0)*(i+.5)/rings),tr_=sum(rs,x=>x);
 let slots=[],leftN=N;rs.forEach((r,i)=>{const c=i===rings-1?leftN:Math.min(leftN,Math.round(N*r/tr_));leftN-=c;for(let j=0;j<c;j++)slots.push({r,a:(j+.5*(i%2)+.25)/c})});
 slots.sort((a,b)=>a.a-b.a);const size=Math.min((r1-r0)/rings*.36,.045);
 P.forEach((e,i)=>dots.push({e,r:slots[i].r,a:slots[i].a*Math.PI*2-Math.PI/2,s:size,g:0,d:slots[i].a*.7+(slots[i].r-r0)}));
 let c=0;for(const [k,g] of new Map(group(P,e=>e[M.dim]).map(x=>x)).entries())arcs.push([k,g.length]);
 if(M.dim==='co'){arcs=[];let i=0;while(i<N){let j=i;while(j<N&&P[j].co===P[i].co)j++;arcs.push({k:P[i].co,a:slots[i].a,b:slots[j-1].a,n:j-i});i=j}}else arcs=[];
}
let frame=0,visible=true,lastFrame=-Infinity,dirty=true;
function schedule(force=false){
 if(force)dirty=true;
 if(!frame&&visible&&!document.hidden&&(!still||dirty))frame=requestAnimationFrame(draw)
}
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule(true)}).observe(cv)
document.addEventListener('visibilitychange',()=>schedule(true))
function draw(now){
 frame=0;if(!visible||document.hidden)return
 if(!dirty&&now-lastFrame<32){schedule();return}
 lastFrame=now;dirty=false;
 const t=still?9:(now-t0)/1000,c=W/2;cx.clearRect(0,0,W,W);
 for(const a of arcs){const on=path[0]===a.k&&tab==='people',s=a.a*Math.PI*2-Math.PI/2,e=s+(a.b-a.a)*Math.PI*2*Math.min(1,t/1.1);cx.beginPath();cx.arc(c,c,c*.975,s,Math.max(s,e));cx.lineWidth=on?6:3;cx.lineCap='round';cx.strokeStyle=on?'#f1c66a':'#4a7487';cx.stroke()}
 const any=lit.size>0;let near=null;
 for(const o of dots){const p=Math.max(0,Math.min(1,(t-o.d*.8)/.7)),k=1-(1-p)**3,on=lit.has(o.e.id),tg=on?1:0;o.g+=still?tg-o.g:(tg-o.g)*.14;
  const br=on&&!still?Math.sin(t*2.4+o.a*3)*.008:0,r=(.32+(o.r-.32)*k+br)*c,x=c+Math.cos(o.a+(1-k)*1.4)*r,y=c+Math.sin(o.a+(1-k)*1.4)*r;o.x=x;o.y=y;
  cx.globalAlpha=k*(.42+.58*o.g);cx.fillStyle=o.g>.5?o.c||'#6fd9c6':'#4f7f94';cx.beginPath();cx.arc(x,y,o.s*c*(.78+.5*o.g),0,7);cx.fill();
  if(mouse){const d=Math.hypot(mouse.x-x,mouse.y-y);if(d<Math.max(12,o.s*c*1.6)&&(!near||d<near.d))near={d,o}}
 }
 cx.globalAlpha=1;const ho=near?.o||dots.find(o=>o.e.id===who);if(ho){cx.beginPath();cx.arc(ho.x,ho.y,ho.s*c*1.9,0,7);cx.lineWidth=2;cx.strokeStyle='#ffffff';cx.stroke()}
 hover=near?.o||null;schedule();
}
function light(n){lit=who?new Set([who]):n.ids;const c={Expired:'#ff9a7a',Urgent:'#f1c66a',Plan:'#a9bec7',Valid:'#6fd9c6'};const w=new Map;if(tab==='docs')for(const k of['Valid','Plan','Urgent','Expired'])for(const d of n.rows)if(d.alert===k)w.set(d.id,c[k]);for(const o of dots)o.c=w.get(o.e.id)}
let size=()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;cv.width=cv.height=W*d;cx.setTransform(d,0,0,d,0,0);schedule(true);wires()};

/* wires */
function wires(){
 const b=$('main').getBoundingClientRect(),svg=$('wires');let s='';const wide=!matchMedia('(max-width:1080px)').matches;
 const link=(x,y,el,on,run)=>{const r=el.getBoundingClientRect(),rtl=r.left+r.width/2<x+b.left,X=(rtl?r.right:r.left)-b.left,Y=r.top+r.height/2-b.top,m=(x+X)/2;const p=`M${x} ${y}C${m} ${y} ${m} ${Y} ${X} ${Y}`;s+=`<path class="${on?'on':''}" d="${p}"/>`+(run?`<path class="run" d="${p}"/>`:'')};
 const d=$('dial').getBoundingClientRect(),K=[...$('kids').children];
 if(K.length){const k0=K[0].getBoundingClientRect(),sg=k0.left<d.left?-1:1,cxp=d.left+d.width/2-b.left,cy=d.top+d.height/2-b.top,R=d.width/2+2;
  K.forEach(el=>{const r=el.getBoundingClientRect(),yy=r.top+r.height/2-b.top,a=Math.max(-.7,Math.min(.7,(yy-cy)/R*.62));const on=el.getAttribute('aria-pressed')==='true';link(cxp+sg*Math.cos(a)*R,cy+Math.sin(a)*R,el,on,on)});
  const on=K.find(x=>x.getAttribute('aria-pressed')==='true');if(on&&wide){const r=on.getBoundingClientRect();for(const el of $('subs').children){const q=el.getAttribute('aria-pressed')==='true';link((sg<0?r.left:r.right)-b.left,r.top+r.height/2-b.top,el,q,q)}}}
 svg.innerHTML=s}

/* render */
let shown=0,cnt=0;function count(n){const el=$('big'),to=n.v,from=shown,s=performance.now(),me=++cnt;shown=to;const f=v=>n.money?short(v):nf(Math.round(v));if(still){el.textContent=f(to);return}const st=t=>{if(me!==cnt)return;const k=Math.min(1,(t-s)/800),q=1-(1-k)**3;el.textContent=f(from+(to-from)*q);if(k<1)requestAnimationFrame(st)};el.textContent=f(to);requestAnimationFrame(st)}
function paint(full){
 const p=cur(),n=p[p.length-1];
 if(full){cards($('kids'),M.root.kids,0,M.root)}else for(const b of $('kids').children)b.setAttribute('aria-pressed',b.dataset.k===path[0]);
 if(p[1]?.kids){const key=tab+co+lang+p[1].k;if($('subs').dataset.key!==key||full){cards($('subs'),p[1].kids.slice(0,8),1,p[1]);$('subs').dataset.key=key}else for(const b of $('subs').children)b.setAttribute('aria-pressed',b.dataset.k===path[1])}else{$('subs').innerHTML='';$('subs').dataset.key=''}
 $('title').textContent=M.title;$('unit').textContent=path.length?n.name:M.root.unit;count(n);side();light(n);schedule(true);wires();setTimeout(wires,620);
 cv.setAttribute('aria-label',L('كل نقطة موظف. المضاء: ','Each dot is an employee. Lit: ')+nf(n.ids.size));
}
// Only anonymous keys and contract amounts are needed by the planner.
window.compFeed=()=>{
 const pay=new Map(D.pay.map(p=>[p.id,p]))
 const rows=M.A.map(e=>{
  const p=pay.get(e.id)
  const basic=D.sample?p.bas:e.basic
  const allow=D.sample?p.alw:Math.round((e.gross-basic)*100)/100
  return {id:e.id,co:e.co,dept:e.dept,job:e.job,basic,allow,g:e.grade}
 })
 return {rows,scope:co,kind:D.sample?'demo':'dashboard'}
}
let lastData,lastScope
function go(first){who=null;build();if(first!==false&&M.root.kids[0])path=[M.root.kids[0].k];else path=path.filter((k,i)=>cur()[i+1]);layout();t0=performance.now();chrome();paint(true)
 if(lastData!==D||lastScope!==co){
  lastData=D;lastScope=co
  window.dispatchEvent(new Event('workforce-changed'))
 }
}
function chrome(){
 const other=document.querySelector('.site-header .language-link');if(other)other.href=other.href.split('?')[0]+'?tab='+tab;
 if(location.protocol.startsWith('http'))history.replaceState(null,'',location.pathname+'?tab='+tab+location.hash);
 $('tabs').innerHTML=TABS.map(([k,a,e])=>`<button role="tab" id="wf-t-${k}" data-t="${k}" aria-selected="${k===tab}">${L(a,e)}</button>`).join('');
 const cs=[...new Set(D.emps.map(e=>e.co))].filter(Boolean).sort();$('co').innerHTML=`<option value="">${L('كل الشركات','All companies')}</option>`+cs.map(c=>`<option ${c===co?'selected':''} value="${esc(c)}">${esc(c)}</option>`).join('');$('co').setAttribute('aria-label',L('الشركة','Company'));
 $('q').placeholder=L('ابحث باسم أو رقم','Search name or ID');$('q').setAttribute('aria-label',$('q').placeholder);
 $('tour').textContent=touring?L('إيقاف العرض','Stop tour'):L('عرض تلقائي','Play tour');$('tour').setAttribute('aria-pressed',!!touring);$('full').textContent=full()?L('إنهاء ملء الشاشة','Exit full screen'):L('ملء الشاشة','Full screen');$('csv').textContent=L('تصدير CSV','Export CSV');$('fl').textContent=L('افتح ملف Excel','Open Excel file');
 $('src').textContent=(D.sample?L('بيانات افتراضية لموظفين غير حقيقيين','Sample data, invented employees'):D.file)+L('، حتى ',', as of ')+dm(D.asof);
 $('foot').textContent=L('كل نقطة في الدائرة موظف نشط، والمضاء منها هو المرتبط بالرقم المختار. ملف HR Toolkit يُقرأ داخل متصفحك فقط ولا يُرفع أو يُحفظ، فافتحه من جديد في كل زيارة.','Each dot is an active employee; lit dots are the people behind the chosen figure. Your HR Toolkit file is read inside this browser only. It is never uploaded or kept, so open it again on each visit.');
}
const stop=()=>{if(touring){clearInterval(touring);touring=0;chrome()}};
function step(){const K=M.root.kids,i=K.findIndex(n=>n.k===path[0]);if(i<K.length-1&&i<3){path=[K[i+1].k];who=null;paint()}else{tab=TABS[(TABS.findIndex(t=>t[0]===tab)+1)%TABS.length][0];go()}}
$('tour').onclick=()=>{if(touring)return stop();touring=setInterval(step,3200);chrome();step()};
addEventListener('pointerdown',e=>{if(!e.target.closest('#wf-tour'))stop();if(!e.target.closest('.find'))$('hits').innerHTML=''});
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;go();$('t-'+tab).focus()}};
$('tabs').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;const i=TABS.findIndex(t=>t[0]===tab),n=(i+d*(lang==='ar'?-1:1)+TABS.length)%TABS.length;tab=TABS[n][0];go();$('t-'+tab).focus()};
$('co').onchange=e=>{co=e.target.value;go()};
const full=()=>document.fullscreenElement===root;
$('full').hidden=!root.requestFullscreen;
$('full').onclick=()=>{(full()?document.exitFullscreen():root.requestFullscreen()).catch(()=>{})};
document.addEventListener('fullscreenchange',()=>{chrome();size()});
$('csv').onclick=()=>{const p=cur(),n=p[p.length-1],t=n.kids?.length?n:p[p.length-2]||n,q=s=>{s=String(s);if(/^[=+\-@\t]/.test(s)&&isNaN(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 const rows=[[L('البند','Item'),L('القيمة','Value'),L('النسبة','Share')],...t.kids.map(k=>[k.name,Math.round(k.v*100)/100,pct(k.v,t.v)])];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='workforce-'+tab+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('main').onclick=e=>{const n=e.target.closest('.node[data-l]'),l=e.target.closest('[data-id]');
 if(n){const v=+n.dataset.l,k=n.dataset.k;who=null;path=path[v]===k?path.slice(0,v):[...path.slice(0,v),k];paint()}
 else if(e.target.closest('#wf-back')){who=null;paint()}else if(l&&M.byId.has(l.dataset.id)){who=l.dataset.id;paint()}
 else if(e.target===cv&&hover){who=hover.e.id;paint()}};
const tip=(x,y,s)=>{const t=$('tip');if(!s){t.style.opacity=0;return}t.textContent=s;t.style.opacity=1;t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,x-t.offsetWidth/2))+'px';t.style.top=Math.max(8,y-t.offsetHeight-16)+'px'};
addEventListener('pointermove',e=>{if(e.target===cv){const r=cv.getBoundingClientRect();schedule(true);mouse={x:e.clientX-r.left,y:e.clientY-r.top};tip(e.clientX,e.clientY,hover&&`${[nm(hover.e),hover.e.job,hover.e.co].join(L('، ',', '))}`)}else{mouse=null;const b=e.target.closest?.('[data-tip]');tip(e.clientX,e.clientY,b?.dataset.tip)}});
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null;for(const o of dots){const d=Math.hypot(o.x-x,o.y-y);if(d<16&&(!b||d<b.d))b={d,o}}hover=b?.o||null;mouse=null});
$('q').oninput=e=>{const s=e.target.value.trim().toLowerCase();$('hits').innerHTML=s?(D.emps.filter(x=>(x.id+' '+x.name+' '+(x.nameEn||'')).toLowerCase().includes(s)).slice(0,6).map(x=>`<button data-e="${esc(x.id)}">${esc(nm(x))}<small>${esc(x.id)}${L('، ',', ')}${esc(x.co)}</small></button>`).join('')||`<button disabled>${L('لا توجد نتيجة','No match')}</button>`):''};
$('q').onkeydown=e=>{if(e.key==='Enter')$('hits').querySelector('[data-e]')?.click();if(e.key==='Escape')$('hits').innerHTML=''};
$('hits').onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;const id=b.dataset.e;if(co&&M.byId.get(id).co!==co){co='';go()}who=id;$('hits').innerHTML='';$('q').value='';paint()};
const lib=()=>window.XLSX?Promise.resolve(XLSX):new Promise((r,j)=>{const s=document.createElement('script');s.src='/assets/vendor/xlsx-0.18.5.full.min.js';s.onload=()=>r(XLSX);s.onerror=()=>j(Error('lib'));document.head.append(s)});
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const say=(a,b)=>$('msg').textContent=L(a,b);say('جارٍ قراءة الملف، قد يستغرق ذلك عدة ثوانٍ…','Reading the file, this can take a few seconds…');
 try{const X=await lib(),buf=await f.arrayBuffer();await new Promise(r=>setTimeout(r,60));
  const wb=X.read(buf,{type:'array',cellFormula:false,cellHTML:false,cellText:false,cellNF:false,sheets:['Employees','Leave','Documents','Entitlements','Payroll Run','Lists','Settings']}),d=fromBook(X,wb);d.file=f.name;stop();D=d;co='';tab='people';$('q').value='';$('hits').replaceChildren();$('msg').textContent='';go()}
 catch(x){const m=String(x.message||x);console.warn(m);if(m==='duplicate')say('رقم موظف مكرر في سجل الموظفين أو مسير الرواتب. لم يتم استيراد الملف.','Duplicate employee ID in Employees or Payroll Run. Import cancelled.');else if(m==='pay')say('راجع أرقام الموظفين والشركات ومطابقة صافي الراتب مع بنوده. لم يتم استيراد الملف.','Check payroll IDs, companies and net pay against the components. Import cancelled.');else if(m==='empty')say('لا يوجد موظفون في الملف. أضفهم في تبويب Employees واحفظ، ثم افتحه مجددًا.','No employees in this file. Add them in the Employees sheet, save, then open it again.');else if(m==='calc')say('لا توجد نتائج محفوظة للمعادلات. افتح الملف في Excel واحفظه، ثم أعد المحاولة.','The formulas have no saved results. Open the file in Excel, save it, then try again.');else if(/password|encrypt/i.test(m))say('الملف محمي بكلمة مرور للفتح. احفظ نسخة بدونها ثم أعد المحاولة.','This file needs a password to open. Save a copy without it, then try again.');else if(m==='lib')say('تعذّر تحميل قارئ Excel. تحقق من الاتصال ثم أعد المحاولة.','The Excel reader did not load. Check your connection and try again.');else say('الملف ليس بصيغة HR Toolkit. اختر HR-Toolkit-Pro.xlsx بعد حفظه.','This is not an HR Toolkit file. Choose HR-Toolkit-Pro.xlsx after saving it.')}
 e.target.value=''};
const start=s=>{D=WorkforceSample.create();if(TABS.some(t=>t[0]===s))tab=s;go();const ro=new ResizeObserver(size);ro.observe(cv);ro.observe($('main'));schedule(true);document.fonts?.ready.then(wires)};
start(new URLSearchParams(location.search).get('tab'));
})();
