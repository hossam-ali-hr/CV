/* Animated workforce dashboard. Reads WorkforceSample, or an HR Toolkit workbook opened in the browser. */
(()=>{
'use strict';
const worker=typeof document==='undefined';
const root=worker||document.getElementById('workforce');if(!root)return;
const $=i=>document.getElementById('wf-'+i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const still=worker||matchMedia('(prefers-reduced-motion:reduce)').matches;
const lang=!worker&&document.documentElement.lang==='ar'?'ar':'en';
let dept='',compare='',period=11,order=[0,1,2,3,4,5];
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
const tr=s=>{const map=lang==='ar'?TR:EN;return Object.hasOwn(map,s)?map[s]:s};

/* workbook */
const num=v=>typeof v==='number'?v:0,sd=v=>typeof v==='number'&&v>1000?new Date(1899,11,30+Math.floor(v)):null,key=v=>String(v??'').trim();
function fromBook(X,wb,ar){
 const rows=(n,need)=>{const ws=wb.Sheets[n];if(!ws){if(need)throw Error('sheet:'+n);return[]}
  const a=X.utils.sheet_to_json(ws,{header:1,raw:true,defval:null,range:7,blankrows:false}),h=(a[0]||[]).map(x=>String(x??'').split('\n')[0].trim());
  return a.slice(1).map(r=>{const o=Object.create(null);h.forEach((k,i)=>{if(k&&!['__proto__','constructor','prototype'].includes(k)&&!(k in o))o[k]=r[i]});return o})};
 const er=rows('Employees',1).filter(r=>key(r['Employee ID']));if(!er.length)throw Error('empty');
 const entries=rows('Entitlements').filter(r=>key(r['Employee ID']));const ent=new Map(entries.map(r=>[key(r['Employee ID']),r]));
 const emps=er.map(r=>{const id=key(r['Employee ID']),x=ent.get(id)||{};return{id,manager:Object.hasOwn(r,'Manager ID')?key(r['Manager ID']):null,basic:r['Basic QAR'],gross:r['Gross QAR'],grade:key(r.Grade),name:key(r.Name)||id,co:key(r.Company),dept:key(r.Department),job:key(r['Job title']),join:sd(r['Join date']),reason:key(r['Exit reason']),exit:sd(r['Last working day']),stat:key(r.Status),yrs:num(r['Service years']),incomplete:!['Gratuity QAR','Leave value QAR','Ticket value QAR'].every(k=>Number.isFinite(x[k])),bal:num(x['Leave balance']),lq:num(x['Leave value QAR']),eos:num(x['Gratuity QAR']),tk:num(x['Ticket value QAR'])}});
 if(emps.some(e=>!e.stat||!e.join))throw Error('calc');
 const unique=(rows)=>new Set(rows.map(x=>x.id.toUpperCase())).size===rows.length
 if(entries.length!==ent.size||!unique(emps))throw Error('duplicate');
 const by=new Map(emps.map(e=>[e.id,e]));
 const leaves=rows('Leave').filter(r=>key(r.Status)==='Approved'&&sd(r['First day'])&&sd(r['Last day'])).map(r=>({id:key(r['Employee ID']),type:key(r['Leave type']),start:sd(r['First day']),end:sd(r['Last day'])})).filter(l=>by.has(l.id));
 const docs=rows('Documents').filter(r=>['Expired','Urgent','Plan','Valid'].includes(key(r.Alert))).map(r=>{const id=key(r['Employee ID']);return{id,name:by.get(id)?.name||(ar?'مستند شركة':'Company document'),co:key(r.Company)||by.get(id)?.co||key(r['Company, if no ID']),dept:by.get(id)?.dept,type:key(r.Document),exp:sd(r['Expiry date']),left:num(r['Days left']),own:key(r.Owner),alert:key(r.Alert)}});
 const payRows=rows('Payroll Run').filter(r=>key(r['Employee ID']))
 if(payRows.some(r=>!Number.isFinite(r['Net pay QAR'])))throw Error('calc')
 const pay=payRows.map(r=>({id:key(r['Employee ID']),co:key(r.Company),dept:by.get(key(r['Employee ID']))?.dept,bas:num(r['Basic QAR']),alw:num(r['Allowances QAR']),ot:num(r['Overtime QAR']),cut:num(r['Absence cut QAR'])+num(r['Leave cut QAR']),adj:num(r['Other adjustments QAR']),net:num(r['Net pay QAR'])}));
 if(!unique(pay))throw Error('duplicate')
 for(const p of pay){
  if(!by.has(p.id)||by.get(p.id).co!==p.co||Math.abs(p.bas+p.alw+p.ot-p.cut+p.adj-p.net)>.00501)throw Error('pay')
 }
 const budget=Object.create(null),ls=X.utils.sheet_to_json(wb.Sheets.Lists||{},{header:1,raw:true,defval:null,range:7});for(const r of ls.slice(1,21)){const c=r.find(x=>x!=null&&x!=='');const i=r.indexOf(c);if(typeof c==='string'&&typeof r[i+1]==='number')budget[c.trim()]=r[i+1]}
 let asof=null;for(const r of X.utils.sheet_to_json(wb.Sheets.Settings||{},{header:1,raw:true,defval:null})){const i=r.findIndex(x=>typeof x==='string'&&x.startsWith('Report date in use'));if(i>=0)asof=sd(r[i+1])}
 if(docs.some(d=>!d.exp)||emps.some(e=>!e.co))throw Error('missing');if(!asof)throw Error('calc');return{missing:['Leave','Documents','Entitlements','Payroll Run'].filter(k=>!wb.Sheets[k]),asof,emps,leaves,docs,pay,budget,month:sd(wb.Sheets['Payroll Run']?.C7?.v)}
}

if(worker){
 self.onmessage=({data})=>{
  try{
   importScripts('/assets/js/book-guard.js','/assets/vendor/xlsx-0.20.3.full.min.js')
   const wb=self.XLSX.read(data.buf,{type:'array',cellFormula:false,cellHTML:false,cellText:false,cellNF:false,sheets:['Employees','Leave','Documents','Entitlements','Payroll Run','Lists','Settings']})
   self.postMessage({result:fromBook(self.XLSX,BookGuard.bounds(self.XLSX,wb),data.ar)})
  }catch(error){self.postMessage({error:error.message||'read'})}
 }
 return
}
/* model: a tree of nodes, each keeps the rows and people behind it */
const TABS=[['people','العدد','Headcount'],['pay','الرواتب','Payroll'],['docs','المستندات','Documents'],['leave','الإجازات','Leave'],['owed','الالتزامات','Liabilities']];
const nm=e=>lang==='en'&&e.nameEn||e.name;
const ids=a=>new Set(a.map(x=>x.id).filter(Boolean));
function capped(g){if(g.length<=8)return g;const r=g.slice(7).flatMap(x=>x[1]);return[...g.slice(0,7),[L('أخرى','Other'),r]]}
function build(){
 const inC=x=>(!co||x.co===co)&&(!dept||x.dept===dept),E=D.emps.filter(inC),A=E.filter(e=>e.stat==='Active'),dim=co?'dept':'co',dim2=co?'job':'dept',y=D.asof.getFullYear();
 const ov=(l,a,b)=>Math.max(0,Math.round((Math.min(l.end,b)-Math.max(l.start,a))/day)+1);
 const byId=new Map(D.emps.map(e=>[e.id,e]));
 const split=(rows,f,val,opt={})=>capped(group(rows,f)).map(([k,r])=>({k,name:tr(k),rows:r,v:val(r),ids:ids(r),...opt})).filter(n=>n.v).sort((a,b)=>b.v-a.v);
 const m={E,A,byId,y,ov,dim};let root;
 if(tab==='people'){const val=r=>r.filter(e=>e.stat==='Active').length;
  root={name:scopeName()||L('كل الشركات','All companies'),rows:E,v:A.length,unit:L('موظف نشط','active employees'),ids:ids(A)};
  root.kids=split(E,e=>e[dim],val);root.kids.forEach(n=>{n.ids=ids(n.rows.filter(e=>e.stat==='Active'));if(!dept&&!co&&D.budget[n.k])n.bud=D.budget[n.k];n.kids=split(n.rows,e=>e[dim2],val);n.kids.forEach(q=>q.ids=ids(q.rows.filter(e=>e.stat==='Active')))});
  const bud=dept||(!co&&E.some(e=>!Number.isFinite(D.budget[e.co])))?0:co?D.budget[co]||0:sum(Object.values(D.budget),x=>x);root.bud=bud;const g=bud-A.length;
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
 if(tab==='leave'){const now=R.filter(l=>l.start<=D.asof&&l.end>=D.asof),soon=D.leaves.filter(l=>l.start>D.asof&&l.start<=add(D.asof,30)&&M.byId.get(l.id)?.stat==='Active'&&(!co||M.byId.get(l.id).co===co)&&(!dept||M.byId.get(l.id).dept===dept)&&(!path[0]||(p[1]?.rows.some(r=>r.type===l.type)))&&(!path[1]||p[2]?.rows.some(r=>M.byId.get(r.id)[M.dim]===M.byId.get(l.id)[M.dim]))),ms=[...Array(12)].map((_,i)=>new Date(M.y,i,1)),bm=ms.map(d=>[lab(d),sum(R,l=>M.ov(l,d,new Date(M.y,d.getMonth()+1,0))),f(d)]),pk=bm.reduce((a,b)=>b[1]>a[1]?b:a);
  out=h()+dlH([[L('في إجازة اليوم','Away today'),nf(ids(now).size)],[L('تبدأ خلال 30 يوم','Starting in 30 days'),nf(soon.length)],[L('عدد الموظفين','People'),nf(ids(R).size)],[L('أعلى شهر','Peak month'),esc(pk[2].replace(/ \d+$/,''))]])+colsH(L('أيام الإجازة بالشهر','Leave days by month'),bm)+list(L('الحالية والقادمة','Away now and next'),[...now,...soon].sort((a,b)=>a.end-b.end).slice(0,60).map(l=>li(l.id,nm(M.byId.get(l.id)),tr(l.type),l.start<=D.asof?L('يعود ','Back ')+dm(add(l.end,1)):L('من ','From ')+dm(l.start))))}
 $('side').innerHTML=out;
}

/* dial */
const cv=$('cv'),cx=cv.getContext('2d');let dots=[],arcs=[],W=0,t0=performance.now(),lit=new Set,mouse=null;
function layout(){
 const P=M.A.slice().sort((a,b)=>a.co.localeCompare(b.co)||a.dept.localeCompare(b.dept)),N=P.length;dots=[];arcs=[];if(!N)return;
 const r0=.5,r1=.93,rings=Math.max(2,Math.min(44,Math.round(Math.sqrt(N*.43/(Math.PI*1.43))*1.0))),rs=[...Array(rings)].map((_,i)=>r0+(r1-r0)*(i+.5)/rings),tr_=sum(rs,x=>x);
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
 const t=still||dots.length>1500?9:(now-t0)/1000,c=W/2;cx.clearRect(0,0,W,W);
 for(const a of arcs){const on=path[0]===a.k&&tab==='people',s=a.a*Math.PI*2-Math.PI/2,e=s+(a.b-a.a)*Math.PI*2*Math.min(1,t/1.1);cx.beginPath();cx.arc(c,c,c*.975,s,Math.max(s,e));cx.lineWidth=on?6:3;cx.lineCap='round';cx.strokeStyle=on?'#f1c66a':'#4a7487';cx.stroke()}
 const any=lit.size>0;let near=null;
 for(const o of dots){const p=Math.max(0,Math.min(1,(t-o.d*.8)/.7)),k=1-(1-p)**3,on=lit.has(o.e.id),tg=on?1:0;o.g+=still||dots.length>1500?tg-o.g:(tg-o.g)*.14;
  const br=on&&!still&&dots.length<=1500?Math.sin(t*2.4+o.a*3)*.008:0,r=(.32+(o.r-.32)*k+br)*c,x=c+Math.cos(o.a+(1-k)*1.4)*r,y=c+Math.sin(o.a+(1-k)*1.4)*r;o.x=x;o.y=y;
  cx.globalAlpha=k*(.42+.58*o.g);cx.fillStyle=o.g>.5?o.c||'#6fd9c6':'#4f7f94';cx.beginPath();cx.arc(x,y,o.s*c*(.78+.5*o.g),0,7);cx.fill();
  if(mouse){const d=Math.hypot(mouse.x-x,mouse.y-y);if(d<Math.max(12,o.s*c*1.6)&&(!near||d<near.d))near={d,o}}
 }
 cx.globalAlpha=1;const ho=near?.o||dots.find(o=>o.e.id===who);if(ho){cx.beginPath();cx.arc(ho.x,ho.y,ho.s*c*1.9,0,7);cx.lineWidth=2;cx.strokeStyle='#ffffff';cx.stroke()}
 hover=near?.o||null;if(t<2.2||dots.some(o=>Math.abs(o.g-(lit.has(o.e.id)?1:0))>.01))schedule();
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
 $('trail').innerHTML=p.map((a,i)=>'<button data-level="'+i+'">'+esc(a.name)+'</button>').join(' / ');
 $('title').textContent=M.title;$('unit').textContent=path.length?n.name:M.root.unit;count(n);side();light(n);register(n);
 const miss={pay:'Payroll Run',docs:'Documents',leave:'Leave',owed:'Entitlements'}[tab]
 if((miss&&D.missing?.includes(miss))||(tab==='owed'&&M.A.some(x=>x.incomplete))||(tab==='pay'&&!M.root.rows.length)){
  $('title').textContent=L('البيانات غير مكتملة · ','Incomplete data · ')+miss
  ++cnt;$('big').textContent='—';$('side').textContent=$('title').textContent
  $('csv').disabled=true;$('kids').replaceChildren();$('subs').replaceChildren()
 }else $('csv').disabled=false
 schedule(true);wires();setTimeout(wires,620);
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
 return {rows,scope:scopeName(),kind:D.sample?'demo':'dashboard'}
}
let lastData,lastScope
function go(first){who=null;build();if(first!==false)path=[];else path=path.filter((k,i)=>cur()[i+1]);layout();t0=performance.now();chrome();overview();paint(true)
 if(lastData!==D||lastScope!==scopeName()){
  lastData=D;lastScope=scopeName()
  window.dispatchEvent(new Event('workforce-changed'))
 }
}
function chrome(){
 syncView()
 $('tabs').innerHTML=TABS.map(([k,a,e])=>`<button role="tab" id="wf-t-${k}" data-t="${k}" aria-selected="${k===tab}">${L(a,e)}</button>`).join('');
 const cs=[...new Set(D.emps.map(e=>e.co))].filter(Boolean).sort();$('co').innerHTML=`<option value="">${L('كل الشركات','All companies')}</option>`+cs.map(c=>`<option ${c===co?'selected':''} value="${esc(c)}">${esc(c)}</option>`).join('');$('co').setAttribute('aria-label',L('الشركة','Company'));
 $('q').placeholder=L('ابحث باسم أو رقم','Search name or ID');$('q').setAttribute('aria-label',$('q').placeholder);
 $('tour').textContent=touring?L('إيقاف العرض','Stop tour'):L('عرض تلقائي','Play tour');$('tour').setAttribute('aria-pressed',!!touring);$('full').textContent=full()?L('إنهاء ملء الشاشة','Exit full screen'):L('ملء الشاشة','Full screen');$('csv').textContent=L('تصدير CSV','Export CSV');$('fl').textContent=L('افتح ملف Excel','Open Excel file');
 $('src').textContent=(D.sample?L('بيانات افتراضية لموظفين غير حقيقيين','Sample data, invented employees'):D.file)+L('، حتى ',', as of ')+dm(D.asof);
 $('foot').textContent=L('كل نقطة في الدائرة موظف نشط، والمضاء منها هو المرتبط بالرقم المختار. ملف HR Toolkit يُقرأ داخل متصفحك فقط ولا يُرفع أو يُحفظ، فافتحه من جديد في كل زيارة.','Each dot is an active employee; lit dots are the people behind the chosen figure. Your HR Toolkit file is read inside this browser only. It is never uploaded or kept, so open it again on each visit.');
}
const stop=()=>{if(touring){clearInterval(touring);touring=0;chrome()}};
function step(){const K=M.root.kids,i=K.findIndex(n=>n.k===path[0]);if(i<K.length-1&&i<3){path=[K[i+1].k];who=null;paint()}else{tab=TABS[(TABS.findIndex(t=>t[0]===tab)+1)%TABS.length][0];go()}}
$('tour').onclick=()=>{if(touring)return stop();if(!isMetric(view))navigate('people');touring=setInterval(step,3200);chrome();step()};
addEventListener('pointerdown',e=>{if(!e.target.closest('#wf-tour'))stop();if(!e.target.closest('.find'))$('hits').innerHTML=''});
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;go();$('t-'+tab).focus()}};
$('tabs').onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;const i=TABS.findIndex(t=>t[0]===tab),n=(i+d*(lang==='ar'?-1:1)+TABS.length)%TABS.length;tab=TABS[n][0];go();$('t-'+tab).focus()};

const full=()=>document.fullscreenElement===root;
$('full').hidden=!root.requestFullscreen;
$('full').onclick=()=>{(full()?document.exitFullscreen():root.requestFullscreen()).catch(()=>{})};
document.addEventListener('fullscreenchange',()=>{chrome();size()});
$('csv').onclick=()=>{const p=cur(),n=p[p.length-1],t=n.kids?.length?n:p[p.length-2]||n;
 const rows=[[L('البند','Item'),L('القيمة','Value'),L('النسبة','Share')],...t.kids.map(k=>[k.name,Math.round(k.v*100)/100,pct(k.v,t.v)])];
 downloadRows(rows,tab)}
function downloadRows(rows,label){const q=s=>{s=String(s);if(/^\s*[=+\-@\t\r]/.test(s)&&isNaN(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='workforce-'+label+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('main').onclick=e=>{const n=e.target.closest('.node[data-l]'),l=e.target.closest('[data-id]');
 if(n){const v=+n.dataset.l,k=n.dataset.k;who=null;path=path[v]===k?path.slice(0,v):[...path.slice(0,v),k];paint()}
 else if(e.target.closest('#wf-back')){who=null;paint()}else if(l&&M.byId.has(l.dataset.id)){who=l.dataset.id;paint()}
 else if(e.target===cv&&hover){who=hover.e.id;paint()}};
const tip=(x,y,s)=>{const t=$('tip');if(!s){t.style.opacity=0;return}t.textContent=s;t.style.opacity=1;t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,x-t.offsetWidth/2))+'px';t.style.top=Math.max(8,y-t.offsetHeight-16)+'px'};
addEventListener('pointermove',e=>{if(e.target===cv){const r=cv.getBoundingClientRect();schedule(true);mouse={x:e.clientX-r.left,y:e.clientY-r.top};tip(e.clientX,e.clientY,hover&&`${[nm(hover.e),hover.e.job,hover.e.co].join(L('، ',', '))}`)}else{mouse=null;const b=e.target.closest?.('[data-tip]');tip(e.clientX,e.clientY,b?.dataset.tip)}});
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null;for(const o of dots){const d=Math.hypot(o.x-x,o.y-y);if(d<16&&(!b||d<b.d))b={d,o}}hover=b?.o||null;mouse=null});
$('q').oninput=e=>{const s=e.target.value.trim().toLowerCase();$('hits').innerHTML=s?(M.E.filter(x=>(x.id+' '+x.name+' '+(x.nameEn||'')).toLowerCase().includes(s)).slice(0,6).map(x=>`<button data-e="${esc(x.id)}">${esc(nm(x))}<small>${esc(x.id)}${L('، ',', ')}${esc(x.co)}</small></button>`).join('')||`<button disabled>${L('لا توجد نتيجة','No match')}</button>`):''};
$('q').onkeydown=e=>{if(e.key==='Enter')$('hits').querySelector('[data-e]')?.click();if(e.key==='Escape')$('hits').innerHTML=''};
$('hits').onclick=e=>{const b=e.target.closest('[data-e]');if(!b)return;const id=b.dataset.e;if(co&&M.byId.get(id).co!==co){co='';go()}who=id;$('hits').innerHTML='';$('q').value='';paint()};
const readBook=file=>BookGuard.run('/assets/js/workforce.js?v=secure1',file,buf=>({buf,ar:lang==='ar'}))
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const say=(a,b)=>$('msg').textContent=L(a,b);say('جارٍ قراءة الملف، قد يستغرق ذلك عدة ثوانٍ…','Reading the file, this can take a few seconds…');
 e.target.disabled=true
 try{const d=await readBook(f);dept=compare='';period=11;hubFile=f;d.file=f.name;stop();prior=null;$('priorstatus').textContent='';D=d;co='';view='overview';tab='people';$('q').value='';$('hits').replaceChildren();$('msg').textContent='';go()}
 catch(x){const m=String(x.message||x);if(m==='bookLimit')say('اختر ملف XLSX عاديًا حتى 20 ميجابايت بأوراق أصغر.','Use a standard XLSX up to 20 MB with smaller sheets.');else if(m==='missing')say('راجع الشركة وتواريخ انتهاء المستندات.','Check company names and document expiry dates.');else if(m==='duplicate')say('رقم موظف مكرر في سجل الموظفين أو المستحقات أو مسير الرواتب. لم يتم استيراد الملف.','Duplicate employee ID in Employees, Entitlements or Payroll Run. Import cancelled.');else if(m==='pay')say('راجع أرقام الموظفين والشركات ومطابقة صافي الراتب مع بنوده. لم يتم استيراد الملف.','Check payroll IDs, companies and net pay against the components. Import cancelled.');else if(m==='empty')say('لا يوجد موظفون في الملف. أضفهم في تبويب Employees واحفظ، ثم افتحه مجددًا.','No employees in this file. Add them in the Employees sheet, save, then open it again.');else if(m==='calc')say('لا توجد نتائج محفوظة للمعادلات. افتح الملف في Excel واحفظه، ثم أعد المحاولة.','The formulas have no saved results. Open the file in Excel, save it, then try again.');else if(/password|encrypt/i.test(m))say('الملف محمي بكلمة مرور للفتح. احفظ نسخة بدونها ثم أعد المحاولة.','This file needs a password to open. Save a copy without it, then try again.');else if(m==='lib')say('تعذّر تحميل قارئ Excel. تحقق من الاتصال ثم أعد المحاولة.','The Excel reader did not load. Check your connection and try again.');else say('الملف ليس بصيغة HR Toolkit. اختر HR-Toolkit-Pro.xlsx بعد حفظه.','This is not an HR Toolkit file. Choose HR-Toolkit-Pro.xlsx after saving it.')}
 e.target.disabled=false;e.target.value=''};
// Document follow-up uses the same node as the dial, including category drill-down.
$('main').insertAdjacentHTML('afterend','<div id="wf-register" hidden></div>')
function register(node){
 const el=$('register')
 el.hidden=tab!=='docs'
 if(el.hidden){el.replaceChildren();return}
 const headers=[L('رقم','ID'),L('الاسم','Holder'),L('الشركة','Company'),L('المستند','Document'),L('ينتهي في','Expires'),L('الحالة','Status'),L('المسؤول','Owner')]
 const data=node.rows.slice().sort((a,b)=>a.exp-b.exp).map(d=>[d.id,M.byId.has(d.id)?nm(M.byId.get(d.id)):d.name,d.co,tr(d.type),dm(d.exp),tr(d.alert),d.own||'—'])
 const owners=distinct(data.map(r=>r[6]))
 el.innerHTML=`<div class="suite-top"><strong>${L('متابعة المستندات','Document follow-up')} · ${esc(node.name)}</strong>
 <select aria-label="${headers[6]}">${options(owners,'',L('كل المسؤولين','All owners'))}</select>
 <button id="wf-docfile">${L('تصدير السجلات','Export records')} CSV</button></div>
 <div class="register-table"><table><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody></tbody></table></div>
 <div class="suite-top"><button id="wf-prev">${L('السابق','Previous')}</button><span></span><button id="wf-next">${L('التالي','Next')}</button></div>`
 let page=0,rows=data
 function show(){
  const start=page*12
  el.querySelector('tbody').innerHTML=rows.slice(start,start+12).map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')
  el.querySelector('span').textContent=rows.length?(start+1)+' – '+Math.min(start+12,rows.length)+' / '+rows.length:'0'
  $('prev').disabled=!page;$('next').disabled=start+12>=rows.length
 }
 el.querySelector('select').onchange=e=>{rows=data.filter(r=>!e.target.value||r[6]===e.target.value);page=0;show()}
 $('prev').onclick=()=>{page--;show()};$('next').onclick=()=>{page++;show()}
 $('docfile').onclick=()=>downloadRows([headers,...rows],'documents')
 show()
}

// Executive view. Only the optional card order persists during this visit.
const scopeName=()=>[co,dept&&tr(dept)].filter(Boolean).join(' / ')
const summary=$('summary')
summary.innerHTML=`<div class="suite-top"><div><h2>${L('الملخص التنفيذي','Executive overview')}</h2><p id="wf-date"></p></div>
<select id="wf-co"></select><select id="wf-dept" aria-label="${L('القسم','Department')}"></select>
<select id="wf-compare" aria-label="${L('مقارنة بشركة','Compare with company')}"></select>
<button id="wf-reset">${L('إعادة ضبط','Reset')}</button><button id="wf-theme"></button>
<button id="wf-pdf">${L('طباعة / PDF','Print / PDF')}</button></div>
<div id="wf-kpis"></div><div id="wf-analysis"></div>
<div class="suite-nav"><a href="#wf-tabs">${L('استكشف التفاصيل','Explore details')}</a><a href="#comp">${L('تحليل التعويضات','Compensation')}</a><a href="#cp-horizon">${L('خطة ٣ سنوات','Three-year plan')}</a><a href="/${lang}/tools/salary-scale.html">${L('سلم الرواتب','Salary scale')}</a>
<button id="wf-arrange">${L('ترتيب البطاقات','Arrange cards')}</button></div><div id="wf-sort" hidden></div>`
$('tabs').insertAdjacentHTML('afterend','<div id="wf-trail"></div>')
$('trail').onclick=e=>{if(e.target.dataset.level!=null){who=null;path=path.slice(0,+e.target.dataset.level);paint()}}
const theme=()=>{$('theme').textContent=root.classList.contains('day')?L('داكن','Dark'):L('فاتح','Light')}
theme()
$('theme').onclick=()=>{root.classList.toggle('day');theme()}
$('pdf').onclick=()=>{stop();document.body.classList.add('suite-print');window.print()}
addEventListener('afterprint',()=>document.body.classList.remove('suite-print'))
$('reset').onclick=()=>{co=dept=compare='';period=11;go()}
$('co').onchange=e=>{co=e.target.value;dept=compare='';go()};
$('dept').onchange=e=>{dept=e.target.value;go()}
$('compare').onchange=e=>{compare=e.target.value;overview()}
$('arrange').onclick=()=>{$('sort').hidden=!$('sort').hidden}
$('sort').onclick=e=>{
 const i=+e.target.dataset.first
 if(Number.isInteger(i)){order=[i,...order.filter(v=>v!==i)];overview()}
}
$('kpis').onclick=e=>{
 const b=e.target.closest('[data-tab]');if(!b)return
 navigate(b.dataset.tab)
 if(tab==='docs'&&M.root.kids.some(k=>k.k==='Expired')){path=['Expired'];paint()}
 $('t-'+tab).focus({preventScroll:true})
}
$('analysis').onclick=e=>{
 const b=e.target.closest('[data-month]')
 if(b){period=+b.dataset.month;overview();$('analysis').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
}
const options=(list,chosen,label)=>'<option value="">'+label+'</option>'+list.map(k=>`<option value="${esc(k)}" ${chosen===k?'selected':''}>${esc(tr(k))}</option>`).join('')
const distinct=a=>[...new Set(a.filter(Boolean))].sort()
function metrics(company){
 const fit=x=>(!company||x.co===company)&&(!dept||x.dept===dept)
 const staff=D.emps.filter(fit),active=staff.filter(x=>x.stat==='Active'),pay=D.pay.filter(fit),docs=D.docs.filter(fit)
 const live=ids(active),away=ids(D.leaves.filter(x=>live.has(x.id)&&x.start<=D.asof&&x.end>=D.asof)).size
 const start=new Date(D.asof.getFullYear()-1,D.asof.getMonth(),D.asof.getDate())
 const at=d=>staff.filter(x=>x.join<=d&&(!x.exit||x.exit>=d)).length
 const exits=staff.filter(x=>x.exit&&x.exit>=start&&x.exit<D.asof).length
 const hires=staff.filter(x=>x.join>start&&x.join<=D.asof).length
 const missing=D.missing||[],expired=docs.filter(x=>x.alert==='Expired').length
 const due=docs.filter(x=>x.alert==='Urgent').length,partial=active.filter(x=>x.incomplete).length
 const budget=dept?null:company?D.budget[company]:distinct(staff.map(x=>x.co)).every(k=>Number.isFinite(D.budget[k]))?sum(Object.values(D.budget),x=>x):null
 const net=sum(pay,x=>x.net),owed=sum(active,x=>x.eos+x.lq+x.tk)
 const money=x=>nf(x,2),na='—'
 const cards=[
 ['people',L('الموظفون النشطون','Active staff'),nf(active.length),budget!=null?L('المعتمد ','Plan ')+nf(budget):L('لا توجد خطة للقسم أو النطاق','No plan for this scope'),budget!=null&&budget!==active.length?'warn':'ok'],
 ['pay',L('صافي الرواتب','Net payroll'),pay.length?money(net):na,'QAR · '+(D.month?mon(D.month)+' '+D.month.getFullYear():L('فترة غير محددة','Period unknown')),'mark'],
 ['docs',L('مستندات منتهية','Expired documents'),missing.includes('Documents')?na:nf(expired),missing.includes('Documents')?na:nf(due)+L(' خلال 30 يومًا',' due in 30 days'),expired?'hot':due?'warn':'ok'],
 ['leave',L('في إجازة','On leave'),missing.includes('Leave')?na:nf(away),dm(D.asof),'mark'],
 ['owed',L('الالتزامات','Liabilities'),partial||missing.includes('Entitlements')?na:money(owed),partial?L('بيانات ناقصة','Incomplete data'):'QAR','mark'],
 ['people',L('دوران العمالة','Turnover'),pct(exits,(at(start)+at(D.asof))/2),L('آخر 12 شهرًا','Trailing 12 months'),'pick']]
 return {cards,at,staff,active,exits,hires,expired,due,partial,pay,missing,budget}
}
function overview(){
 $('q').value='';$('hits').replaceChildren();const a=metrics(co),b=compare?metrics(compare):null
 const cs=distinct(D.emps.map(x=>x.co))
 $('dept').innerHTML=options(distinct(D.emps.filter(x=>!co||x.co===co).map(x=>x.dept)),dept,L('كل الأقسام','All departments'))
 $('compare').innerHTML=options(cs.filter(x=>x!==co),compare,L('مقارنة مع…','Compare with…'))
 const scope=scopeName()||L('كل الشركات','All companies')
 $('date').textContent=[D.sample?L('بيانات تجريبية','Demo data'):L('ملف محلي','Local workbook'),dm(D.asof),scope,compare&&L('مقابل ','vs ')+compare].filter(Boolean).join(' · ')
 $('kpis').innerHTML=order.map(i=>{
  const [target,label,value,hint,color]=a.cards[i]
  return `<button data-tab="${target}" style="--accent:var(--${color})"><span>${label}</span><b dir="ltr">${value}</b><small>${hint}</small>${b?`<em>${esc(compare)} · <bdi>${b.staff.length?b.cards[i][2]:'—'}</bdi></em>`:''}</button>`
 }).join('')
 $('sort').innerHTML=L('انقل للأول ','Move to first ')+order.map(i=>`<button data-first="${i}">${a.cards[i][1]}</button>`).join('')
 const months=Array.from({length:12},(_,i)=>{
  const d=new Date(M.y,D.asof.getMonth()-11+i,1),end=new Date(Math.min(D.asof,new Date(d.getFullYear(),d.getMonth()+1,0)))
  const prev=add(d,-1),opening=a.at(prev),close=a.at(end)
  return {label:mon(d)+' '+d.getFullYear(),opening,close,other:b?.staff.length?b.at(end):null,hires:a.staff.filter(x=>x.join>=d&&x.join<=end).length,exits:a.staff.filter(x=>x.exit&&x.exit>=prev&&x.exit<end).length}
 })
 const max=Math.max(1,...months.flatMap(m=>[m.close,m.other||0])),m=months[period]
 const bars=months.map((v,i)=>`<button data-month="${i}" aria-pressed="${period===i}" title="${v.label} · ${v.close}" aria-label="${v.label} · ${v.close}"><i style="height:${v.close/max*100}%"></i>${v.other!=null?`<i style="height:${v.other/max*100}%"></i>`:''}</button>`).join('')
 const notes=[]
 if(!a.missing.includes('Documents')&&(a.expired||a.due))notes.push(L(`راجع ${a.expired} مستندًا منتهيًا و${a.due} تستحق التجديد خلال 30 يومًا.`,`Review ${a.expired} expired documents and ${a.due} due within 30 days.`))
 const gap=a.budget-a.active.length
 if(a.budget!=null&&gap)notes.push(L('الفرق عن العدد المعتمد · ','Headcount vs plan · ')+(gap>0?L('عجز ','short by '):L('زيادة ','over by '))+nf(Math.abs(gap)))
 const values=a.pay.map(p=>p.net).sort((x,y)=>x-y)
 if(values.length>=8){
  const q=f=>values[Math.floor((values.length-1)*f)],lo=q(.25),hi=q(.75),bound=1.5*(hi-lo)
  const out=values.filter(x=>x<lo-bound||x>hi+bound).length
  if(out)notes.push(nf(out)+L(' رواتب صافية خارج النطاق الإحصائي (1.5 × IQR). راجع اختلاف الوظائف.',' net payments outside 1.5 × IQR fences. Check role mix.'))
 }
 const quality=[...a.missing,a.partial&&L('مستحقات ناقصة ','Incomplete entitlements ')+a.partial,a.at(D.asof)!==a.active.length&&L('راجع تواريخ الخدمة','Review service dates'),b&&!b.staff.length&&L('لا توجد سجلات للمقارنة','No matching comparison records')].filter(Boolean)
 reporting(a)
 $('analysis').innerHTML=`<div><strong>${L('حركة الموظفين','Staff movement')} · ${m.label}</strong>
 <p>${L('البداية ','Open ')}${m.opening} · ${L('تعيينات ','Hires ')}${m.hires} · ${L('مغادرات ','Exits ')}${m.exits} · ${L('النهاية ','Close ')}${m.close}${m.other!=null?' · '+esc(compare)+' '+m.other:''}</p>
 <div dir="ltr" class="suite-bars">${bars}</div><div dir="ltr" class="suite-axis"><span>${months[0].label}</span><span>${months[11].label}</span></div></div>
 <div><strong>${L('أولويات المراجعة','Review priorities')}</strong>
 ${notes.map(s=>'<p>• '+s+'</p>').join('')}
 <p>${L('آخر 12 شهرًا','Last 12 months')} · ${a.hires} ${L('تعيين','hires')} · ${a.exits} ${L('مغادرة','exits')}</p>
 <small>${L('سجلات الرواتب','Payroll rows')} ${a.pay.length} · ${L('سجلات الموظفين','Staff records')} ${a.staff.length} ${quality.length?' · ⚠ '+esc(quality.join(' · ')):''}</small></div>`
}

// Store only the payroll fields needed for the selected comparison.
let prior=null,revision=0
$('analysis').insertAdjacentHTML('afterend',`
<div id="wf-insights">
<strong hidden>${L('تحليل الرواتب وتوقع المغادرات','Payroll changes & exit outlook')}</strong>
<div class="ins-grid">
<div><strong>${L('مقارنة صافي الرواتب','Net payroll comparison')} · QAR</strong>
<div id="wf-variance"></div>
<div class="ins-actions"><button id="wf-loadprior"></button><button id="wf-clearprior">${L('إزالة المقارنة','Clear comparison')}</button></div>
<input hidden type="file" accept=".xlsx" id="wf-prior">
<p role="status" id="wf-priorstatus"></p></div>
<div><strong>${L('توقعات 90 يومًا','90-day outlook')}</strong>
<div id="wf-forecast"></div></div>
</div>
<div class="ins-brief"><strong>${L('موجز للإدارة','Management brief')}</strong>
<p id="wf-brief"></p><button id="wf-ai">${L('صياغة بالذكاء الاصطناعي على الجهاز','Draft with on-device AI')}</button>
<p role="status" id="wf-draft"></p></div>
</div>`)
const monthID=d=>d&&Number.isFinite(+d)?d.getFullYear()*12+d.getMonth():null
const monthText=d=>mon(d)+' '+d.getFullYear()
$('loadprior').onclick=()=>$(D.sample?'file':'prior').click()
$('clearprior').onclick=()=>{prior=null;$('priorstatus').textContent='';overview()}
$('prior').onchange=async e=>{
 const input=e.target,file=input.files[0],current=D
 if(!file)return
 const status=$('priorstatus')
 $('loadprior').disabled=true
 status.textContent=L('جارٍ التحقق…','Checking…')
 try{
  const previous=await readBook(file)
  if(current!==D)return
  if(!previous.pay.length||!monthID(previous.month)||monthID(previous.month)>=monthID(D.month)){
   status.textContent=L('اختر مسيرًا غير فارغ لشهر أقدم من الشهر الحالي.','Select a non-empty payroll from an earlier month.')
   return
  }
  prior={month:previous.month,pay:previous.pay.map(({co,dept,net,ot})=>({co,dept,net,ot}))}
  status.textContent=''
  overview()
 }catch{
  if(current===D)status.textContent=L('تعذر التحقق من مسير HR Toolkit السابق. راجع الملف والمعادلات.','Cannot verify prior HR Toolkit payroll. Check workbook and formulas.')
 }finally{input.value='';$('loadprior').disabled=false}
}
// Estimate the next 90 days from historical person-days, including leavers.
// Hold out the latest 90 days to show a retrospective check, not a confidence interval.
function outlook(a){
 const serial=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/day
 const end=serial(D.asof)+1
 const rows=a.staff.map(e=>({start:serial(e.join),stop:e.exit?serial(e.exit)+1:Infinity,reason:e.reason}))
 const left=rows.filter(r=>r.stop<=end&&r.stop>end-365)
 const voluntary=left.length>0&&left.every(r=>r.reason)
 const name=voluntary?L('استقالات','resignations'):L('مغادرات بكل الأسباب','all exits')
 const windowStats=(from,to)=>{
  let days=0,events=0
  for(const r of rows){
   days+=Math.max(0,Math.min(to,r.stop)-Math.max(from,r.start))
   if(r.stop>from&&r.stop<=to&&(!voluntary||/^(resignation|استقالة)$/i.test(r.reason)))events++
  }
  return {days,events}
 }
 const year=windowStats(end-365,end),train=windowStats(end-365,end-90),test=windowStats(end-90,end)
 const valid=a.active.length>=10&&year.days>=3650&&year.events>=5&&a.at(D.asof)===a.active.length&&
  rows.some(r=>r.start<=end-365&&r.stop>end-365)&&!rows.some(r=>r.stop<=r.start)&&
  !a.staff.some(x=>x.stat==='Left'&&!x.exit)
 const estimate=valid?year.events/year.days*90*a.active.length:null
 const check=valid&&train.events>=3&&test.days?train.events/train.days*test.days:null
 return {name,estimate,check,actual:test.events,events:year.events}
}
function reporting(a){
 const version=++revision
 $('insights').open=true
 const f=outlook(a),forecast=$('forecast'),variance=$('variance')
 const lines=[L(`خلال 12 شهرًا انضم ${a.hires} وغادر ${a.exits}.`,`In 12 months, ${a.hires} joined and ${a.exits} left.`)]
 const facts={active:a.active.length,hires12m:a.hires,exits12m:a.exits}
 forecast.innerHTML=`<b>${f.estimate===null?'—':nf(f.estimate,1)} · ${f.name}</b>
 <p>${L('آخر 365 يومًا','Last 365 days')} · ${f.events} ${f.name}</p>
 <p>${f.estimate===null?L('يلزم 10 موظفين نشطين على الأقل، وتغطية سنة بمتوسط 10 موظفين و5 حالات على الأقل. راجع التواريخ أيضًا.','Requires 10 active staff, a year averaging 10 staff, at least 5 events and consistent dates.'):L('تقدير 90 يومًا بافتراض ثبات عدد الفريق ومعدل المغادرات لكل يوم تقويمي من مدة الخدمة.','90-day estimate at current staffing and a constant event rate per calendar day of employment.')}</p>
 ${f.check===null?'':'<p>'+L('اختبار آخر 90 يومًا باستخدام أيام الخدمة الفعلية · المتوقع ','Last 90 days at actual exposure · expected ')+nf(f.check,1)+L('، الفعلي ',', observed ')+f.actual+'</p>'}
 <small>${L('يتطلب سجلًا كاملًا للمغادرين. تُحسب الاستقالات وحدها عند اكتمال الأسباب (Resignation أو استقالة).','Requires complete leaver history. Counts resignations alone when all reasons are present (Resignation or استقالة).')}</small>`
 if(f.estimate!==null)lines.push(L(`تقدير 90 يومًا · ${nf(f.estimate,1)} (${f.name}).`,`90-day estimate · ${nf(f.estimate,1)} (${f.name}).`))
 $('loadprior').textContent=D.sample?L('افتح ملف الشهر الحالي','Open current workbook'):L('اختر ملف شهر سابق','Select earlier workbook')
 $('loadprior').disabled=!D.sample&&(!monthID(D.month)||!D.pay.length)
 $('clearprior').hidden=!prior
 variance.innerHTML='<p>'+L('اختر ملفين من HR Toolkit لنفس الجهة، الأحدث أولًا. المقارنة حسب الشركة والقسم المحددين.','Use two HR Toolkit files for the same organisation, latest first. Comparison follows the main company and department filters.')+'</p>'
 if(!D.sample&&!prior)variance.innerHTML+='<b>'+(monthID(D.month)&&D.pay.length?monthText(D.month):L('تحقق من تاريخ المسير وسجلاته','Check payroll date and rows'))+'</b>'
 if(prior){
  const before=prior.pay.filter(x=>(!co||co===x.co)&&(!dept||dept===x.dept)),after=a.pay
  if(!before.length||!after.length)variance.textContent=L('لا توجد سجلات مطابقة في أحد الشهرين.','One month has no matching rows.')
  else{
   const totals=r=>Math.round(sum(r,x=>x.net)*100)/100
   const old=totals(before),now=totals(after),delta=Math.round((now-old)*100)/100
   const signed=n=>(n>0?'+':'')+nf(n,2)
   const change=old>0?pct(delta,old):'—'
   const rows=[[L('الفترة','Period'),monthText(prior.month),monthText(D.month)],[L('السجلات','Rows'),before.length,after.length],[L('الصافي','Net'),nf(old,2),nf(now,2)],[L('متوسط الصافي','Mean net'),nf(old/before.length,2),nf(now/after.length,2)],[L('الإضافي','Overtime'),nf(sum(before,x=>x.ot),2),nf(sum(after,x=>x.ot),2)]]
   variance.innerHTML='<b dir="ltr">'+signed(delta)+' QAR · '+change+'</b>'+rows.map(r=>'<div class="ins-row">'+r.map(v=>'<span>'+esc(v)+'</span>').join('')+'</div>').join('')
   const volume=(after.length-before.length)*old/before.length
   lines.push(L(`تغيّر الصافي بين ${monthText(prior.month)} و${monthText(D.month)} بمقدار ${signed(delta)} ريال. أثر عدد السجلات ${signed(volume)} وأثر متوسط الصافي ${signed(delta-volume)} ريال.`,`Net change from ${monthText(prior.month)} to ${monthText(D.month)} was QAR ${signed(delta)}. Row count effect at prior mean pay was ${signed(volume)}, mean pay effect ${signed(delta-volume)} QAR.`))
   facts.netChangeQAR=delta
  }
 }
 if(!a.missing.includes('Documents')&&(a.expired||a.due)){
  facts.expired=a.expired;facts.due30=a.due
  lines.push(L(`راجع ${a.expired} مستندًا منتهيًا و${a.due} خلال 30 يومًا.`,`Review ${a.expired} expired documents and ${a.due} due within 30 days.`))
 }
 $('brief').textContent=lines.join(' ')
 const button=$('ai'),draft=$('draft')
 draft.textContent=''
 button.disabled=false
 button.onclick=async()=>{
  let session
  const opts={expectedInputs:[{type:'text',languages:['en']}],expectedOutputs:[{type:'text',languages:[lang]}]}
  button.disabled=true
  draft.textContent=L('جارٍ التحقق من النموذج المحلي…','Checking local model…')
  try{
   if(!window.LanguageModel||await window.LanguageModel.availability(opts)!=='available')throw Error()
   if(version!==revision)return
   session=await window.LanguageModel.create(opts)
   const result=await session.prompt('Write two short HR review actions in '+(lang==='ar'?'Arabic':'English')+'. Do not infer causes or invent figures. Use only these aggregate metrics '+JSON.stringify(facts))
   if(version===revision)draft.textContent=L('مسودة آلية للمراجعة · ','AI draft for review · ')+result
  }catch{
   if(version===revision)draft.textContent=L('تعذر تشغيل النموذج المحلي بهذه اللغة. الموجز الحسابي متاح أعلاه.','On-device AI unavailable in this language. The calculated brief remains above.')
  }finally{session?.destroy?.();if(version===revision)button.disabled=false}
 }
}

// Switch workspaces without reloading the workbook or the compensation scenario.
const spaces=[
 ['overview','الملخص التنفيذي','Executive overview'],
 ...TABS,
 ['forecast','التوقعات والمقارنة','Forecast & trends'],
 ['comp','الأجور والترقيات','Compensation'],
 ['cp-horizon','خطة ٣ سنوات','Three-year plan'],
 ['report','تقرير الإدارة','Management report']
]
const shell=document.createElement('div'),nav=document.createElement('nav'),comp=document.getElementById('comp')
shell.id='suite-shell'
nav.id='suite-menu'
nav.setAttribute('aria-label',L('واجهات لوحة القوى العاملة','Dashboard sections'))
root.before(shell)
shell.append(nav,root,comp)
const currentKey=()=>location.hash.slice(1)
const exists=k=>spaces.some(x=>x[0]===k)
const isMetric=k=>TABS.some(x=>x[0]===k)
let view=exists(currentKey())?currentKey():isMetric(new URLSearchParams(location.search).get('tab'))?new URLSearchParams(location.search).get('tab'):'overview'
const links=spaces.map(([k,a,e])=>`<a href="#${k}" data-space="${k}">${L(a,e)}</a>`).join('')
nav.innerHTML=`<strong>${L('مساحة العمل','Workspace')}</strong>${links}<a href="/${lang}/tools/salary-scale.html" target="_blank" rel="noopener">${L('هيكل الرواتب','Salary structure')} ↗</a>`
const jump=document.createElement('select')
jump.setAttribute('aria-label',nav.getAttribute('aria-label'))
jump.innerHTML=spaces.map(([k,a,e])=>`<option value="${k}">${L(a,e)}</option>`).join('')+`<option value="salary">${L('هيكل الرواتب','Salary structure')} ↗</option>`
nav.prepend(jump)
const orgLink=document.createElement('a')
orgLink.href='/'+lang+'/projects/org-chart.html'
orgLink.target='_blank';orgLink.rel='noopener'
orgLink.textContent=L('الهيكل التنظيمي','Org chart')+' ↗'
nav.lastElementChild.before(orgLink)
jump.add(new Option(orgLink.textContent,'org'))
orgLink.onclick=e=>{
 if(D.sample)return
 e.preventDefault()
 if(!M.A.length){$('msg').textContent=L('لا يوجد موظفون نشطون في التحديد.','No active employees in scope.');return}
 if(!confirm(L('فتح نسخة من الأرقام والأسماء والوظائف والشركات والأقسام والمديرين للتحديد الحالي في تبويب جديد؟ لا تُنقل الرواتب.','Open a copy of selected IDs, names, jobs, companies, departments and manager IDs in a new tab? Pay is excluded.')))return
 const data=M.A.map(({id,name,job,co,dept,manager})=>({id,name,job,co,dept,manager:manager??null}))
 const dest=window.open(orgLink.href+'#selection','_blank')
 if(!dest){$('msg').textContent=L('اسمح بفتح تبويب جديد.','Allow a new tab.');return}
 const send=e=>{
  if(e.origin!==location.origin||e.source!==dest||e.data!=='org-ready')return
  window.removeEventListener('message',send)
  if(!dest.closed&&dest.location.pathname===orgLink.pathname)dest.postMessage({type:'org-data',rows:data},location.origin)
 }
 window.addEventListener('message',send)
 setTimeout(()=>window.removeEventListener('message',send),20000)
}
let hubFile
const hubLink=document.createElement('a')
hubLink.href='/'+lang+'/tools/hub.html'
hubLink.textContent=L('مركز التحليلات','HR Intelligence Hub')+' ↗'
hubLink.target='_blank';hubLink.rel='noopener'
nav.lastElementChild.before(hubLink)
jump.add(new Option(hubLink.textContent,'hub'))
hubLink.onclick=e=>{
 if(!hubFile)return
 e.preventDefault()
 if(!confirm(L('فتح الملف الكامل بكل الشركات والرواتب داخل مركز التحليلات في تبويب محلي جديد؟','Open the whole workbook including all companies and pay in a new local analysis tab?')))return
 const file=hubFile,dest=window.open(hubLink.href+'#receive','_blank')
 if(!dest)return alert(L('اسمح بفتح التبويب','Allow pop-ups'))
 const send=event=>{
  if(event.origin!==location.origin||event.source!==dest||event.data!=='hub-ready')return
  removeEventListener('message',send)
  if(!dest.closed&&dest.location.pathname===hubLink.pathname)dest.postMessage({type:'hub-file',file},location.origin)
 }
 addEventListener('message',send);setTimeout(()=>removeEventListener('message',send),20000)
}
if(location.hash==='#receive'&&window.opener){
 const from=opener
 const accept=e=>{
  if(e.origin!==location.origin||e.source!==from||e.data?.type!=='hub-file'||!(e.data.file instanceof File))return
  removeEventListener('message',accept)
  const dt=new DataTransfer();dt.items.add(e.data.file);$('file').files=dt.files
  $('file').dispatchEvent(new Event('change'))
  window.opener=null
 }
 addEventListener('message',accept);from.postMessage('hub-ready',location.origin)
}
jump.onchange=()=>{if(jump.value==='hub'){jump.value=view;hubLink.click()}else if(jump.value==='org'){jump.value=view;orgLink.click()}else if(jump.value==='salary'){jump.value=view;nav.lastElementChild.click()}else navigate(jump.value)}
nav.onclick=e=>{if(e.target.dataset.space&&!e.ctrlKey&&!e.metaKey){e.preventDefault();navigate(e.target.dataset.space)}}
$('summary').querySelector('.suite-nav').addEventListener('click',e=>{
 const item=e.target.closest('a')
 if(!item||!item.hash)return
 e.preventDefault();navigate(item.hash==='#wf-tabs'?'people':item.hash.slice(1))
})
const additional=document.createElement('button')
additional.textContent=L('التوقعات والمقارنة','Forecast & trends')
additional.onclick=()=>navigate('forecast')
$('arrange').before(additional)
const fileLabel=root.querySelector('.file')
$('co').before(fileLabel)
const title=$('summary').querySelector('h2')
const compact=document.createElement('button')
compact.id='wf-home'
compact.textContent=L('الملخص التنفيذي','Overview')
compact.onclick=()=>navigate('overview')
$('theme').before(compact)
function syncView(){
 const detail=isMetric(view)
 if(detail)view=tab
 shell.dataset.view=view
 shell.dataset.detail=String(detail)
 shell.dataset.planning=String(['comp','cp-horizon'].includes(view))
 jump.value=view
 title.textContent=L(...spaces.find(s=>s[0]===view).slice(1))
 nav.querySelectorAll('[data-space]').forEach(el=>el.setAttribute('aria-current',el.dataset.space===view?'page':'false'))
 const link=document.querySelector('.site-header .language-link')
 if(link)link.href=link.href.split('?')[0].split('#')[0]+'#'+view
 if(location.protocol.startsWith('http'))history.replaceState(null,'',location.pathname+(detail?'?tab='+tab:'')+'#'+view)
}
function navigate(k,push=true){
 if(!exists(k))return
 stop()
 if(full()&&['comp','cp-horizon'].includes(k))document.exitFullscreen().catch(()=>{})
 if(push&&view!==k)history.pushState(null,'',location.pathname+'#'+k)
 view=k
 if(isMetric(k))tab=k
 go()
 shell.scrollIntoView({block:'start',behavior:'instant'})
}
window.addEventListener('popstate',()=>navigate(exists(currentKey())?currentKey():'overview',false))

const start=s=>{D=WorkforceSample.create();if(isMetric(view))tab=view;go();const ro=new ResizeObserver(size);ro.observe(cv);ro.observe($('main'));schedule(true);document.fonts?.ready.then(wires)};
start(new URLSearchParams(location.search).get('tab'));
})();
