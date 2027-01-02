// Hub arithmetic and text rules. No DOM access, so tests/hub-core.cjs can check it in Node.
(root=>{
'use strict'
const trim=x=>String(x??'').trim()
const numeric=x=>typeof x==='number'&&Number.isFinite(x)
const round=x=>Math.round((x+Number.EPSILON*Math.sign(x))*100)/100
const id=r=>trim(r['Employee ID']).toUpperCase()
const isActive=r=>['','active','نشط','نشطة','على رأس العمل'].includes(trim(r.Status).toLowerCase())
function duplicates(list){
 const seen=new Set(),dups=new Set()
 for(const v of list)if(v){if(seen.has(v))dups.add(v);seen.add(v)}
 return dups
}
// Minutes after midnight. Accepts Excel times, Excel date-times, HH:MM, HH:MM:SS and AM/PM.
function clock(v){
 if(numeric(v)&&v>=0)return Math.round((v%1)*1440)%1440
 const m=/^(\d{1,2}):([0-5]\d)(?::[0-5]\d)?\s*(am|pm|ص|م)?$/i.exec(trim(v))
 if(!m)return NaN
 let h=+m[1];const half=(m[3]||'').toLowerCase()
 if(half){if(h<1||h>12)return NaN;h=h%12+(half==='pm'||half==='م'?12:0)}
 return h<24?h*60+ +m[2]:NaN
}
function day(v){
 if(numeric(v)&&v>0&&v<2958466)return new Date((Math.floor(v)-25569)*864e5).toISOString().slice(0,10)
 const s=trim(v)
 if(!/^\d{4}-\d\d-\d\d$/.test(s)||Number.isNaN(Date.parse(s)))return ''
 return new Date(s).toISOString().slice(0,10)===s?s:''
}
// mode "deduct" charges minutes beyond the grace; "full" charges all minutes once the grace is passed.
function punches(records,{start,end,grace=0,mode='deduct',floor=0}){
 const night=end<start,finish=end+(night?1440:0),dups=duplicates(records.map(r=>id(r)&&day(r.Date)?id(r)+'/'+day(r.Date):''))
 return records.map(r=>{
  const out={id:id(r),date:day(r.Date),late:0,early:0,extra:0,worked:0,code:''}
  const a=clock(r.In),b=clock(r.Out),inn=night&&a<start-720?a+1440:a,exit=night&&b<start?b+1440:b
  if(!out.id)out.code='id'
  else if(!out.date)out.code='date'
  else if(dups.has(out.id+'/'+out.date))out.code='dup'
  else if(!trim(r.In)&&!trim(r.Out))out.code='both'
  else if(!trim(r.In))out.code='in'
  else if(!trim(r.Out))out.code='out'
  else if(Number.isNaN(a)||Number.isNaN(b))out.code='time'
  else if(exit<=inn)out.code='order'
  else if(exit-inn>1080)out.code='long'
  if(out.code)return out
  const delay=inn-start,over=exit-finish
  out.late=delay>grace?(mode==='full'?delay:delay-grace):0
  out.early=Math.max(0,finish-exit)
  out.extra=over>=floor&&over>0?over:0
  out.worked=exit-inn
  return out
 })
}
function summaries(records){
 const dups=duplicates(records.map(r=>id(r)&&day(r.Date)?id(r)+'/'+day(r.Date):''))
 return records.map(r=>{
  const late=r['Late minutes']??0,hours=['Daytime overtime h','Night overtime h','Rest-day hours'].map(k=>r[k]??0)
  const out={id:id(r),date:day(r.Date),late:0,early:0,extra:0,worked:0,code:''}
  out.code=!out.id?'id':!out.date?'date':dups.has(out.id+'/'+out.date)?'dup':[late,...hours].some(x=>!numeric(x)||x<0)?'time':''
  if(!out.code){out.late=late;out.extra=60*hours.reduce((s,x)=>s+x,0)}
  return out
 })
}
const PAY=['Basic QAR','Allowances QAR','Overtime QAR','Absence cut QAR','Leave cut QAR','Other adjustments QAR','Net pay QAR']
function payroll(pay,people){
 const dups=duplicates(pay.map(id)),master=new Map(people.map(r=>[id(r),r])),rows=[]
 let gaps=0,pairs=0
 for(const r of pay){
  const key=id(r),codes=[],who=master.get(key),[a,b,c,d,e,f,n]=PAY.map(k=>r[k]),paid=r['Paid QAR']
  const gone=PAY.filter(k=>!numeric(r[k])),calc=gone.length?null:round(a+b+c-d-e+f)
  if(!key)codes.push('id')
  if(dups.has(key))codes.push('dup')
  if(key&&people.length&&!who)codes.push('unknown')
  if(who&&!isActive(who))codes.push('left')
  if(gone.length)codes.push('parts')
  else if(Math.abs(n-calc)>.005)codes.push('net')
  const share=r['Paid share of month']
  if(who&&numeric(a)&&numeric(who['Basic QAR'])&&(share==null||share===1)&&Math.abs(a-who['Basic QAR'])>.005)codes.push('basic')
  const gap=numeric(n)&&numeric(paid)?round(paid-n):null
  if(gap===null)codes.push('unpaid')
  else if(gap)codes.push(gap>0?'over':'under')
  if(n<0||paid<0)codes.push('negative')
  if(key&&!dups.has(key)&&gap!==null){gaps+=Math.abs(gap);pairs++}
  rows.push({id:key,calc,net:n,paid,gap,codes,gone})
 }
 const listed=new Set(pay.map(id))
 const absent=pay.length?people.filter(r=>isActive(r)&&id(r)&&!listed.has(id(r))):[]
 for(const r of absent)rows.push({id:id(r),calc:null,net:null,paid:null,gap:null,codes:['absent'],gone:[]})
 return {rows,gaps:round(gaps),pairs,absent:absent.length,review:rows.filter(r=>r.codes.length).length}
}
// Depth -1: path enters a cycle. Depth -2: path ends at someone outside the active roster.
function lines(active){
 const boss=new Map(active.map(r=>[id(r),trim(r['Manager ID']).toUpperCase()])),counts=new Map(),memo=new Map([['',0]])
 for(const b of boss.values())if(boss.has(b))counts.set(b,(counts.get(b)||0)+1)
 return active.map(r=>{
  let x=id(r);const chain=new Set()
  while(boss.has(x)&&!chain.has(x)&&!memo.has(x)){chain.add(x);x=boss.get(x)}
  let depth=memo.has(x)?memo.get(x):chain.has(x)?-1:-2
  for(const k of [...chain].reverse()){if(depth>=0)depth++;memo.set(k,depth)}
  return {id:id(r),manager:boss.get(id(r)),depth,reports:counts.get(id(r))||0}
 })
}
function budget({gross,basic,count,basis='basic',raise=0,raiseMonth=1,hires=0,rate=0,month=1,extra=0}){
 const lift=(basis==='gross'?gross:basic)*raise/100
 const rows=Array.from({length:12},(_,i)=>{
  const m=i+1,add=m>=month?hires:0,current=gross+(m>=raiseMonth?lift:0),fresh=add*rate
  return [m,count+add,round(current),round(fresh),round(current+fresh)]
 })
 const raises=round(lift*(13-raiseMonth)),recruits=round(hires*rate*(13-month)),base=round(gross*12)
 return {rows,base,raises,recruits,total:round(base+raises+recruits+extra)}
}
// Keyword comparison: light Arabic and English normalisation, no meaning or ranking model.
const plainText=s=>trim(s).toLowerCase().replace(/[\u064b-\u065f\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
const stem=w=>{
 if(/^[\u0621-\u064a]+$/.test(w)){const s=w.replace(/^(وال|بال|كال|فال|ولل|لل|ال)/,'');return s.length>2?s:w}
 return w.length>4&&/[^s]s$/.test(w)?w.slice(0,-1):w
}
const canon=s=>plainText(s).replace(/[^\p{L}\p{N}+#]+/gu,' ').trim().split(' ').filter(Boolean).map(stem).join(' ')
const has=(text,phrase)=>!!phrase&&(' '+text+' ').replaceAll(' و'+phrase+' ',' '+phrase+' ').includes(' '+phrase+' ')
const STOP=new Set('with this that from will have your their they them able must should would into other more than about team work working role years year experience strong good skills ability candidate candidates required including company based join looking following على القدره العمل التي الذي الوظيفه خبره سنوات سنه يجب لدي هذا هذه ذلك ضمن خلال مثل الي من في عن مع او ان يكون تكون جيد جيده مهارات شركه فريق المرشح'.split(' ').map(stem))
function match(cv,ad,wanted,skills){
 const c=canon(cv),a=canon(ad),seen=new Set(),items=[]
 const known=phrase=>skills.find(s=>s.some(x=>x.split('|').some(y=>canon(y)===phrase)))
 const forms=s=>s.flatMap(x=>x.split('|')).map(canon)
 const add=(label,list,kind)=>{const k=canon(label);if(k&&!seen.has(k)){seen.add(k);items.push({label,kind,found:list.some(f=>has(c,f))})}}
 const used=new Set()
 for(const raw of trim(wanted).split(/[,،\n]/).map(trim).filter(Boolean)){
  const skill=known(canon(raw));if(skill)used.add(skill)
  add(raw,skill?forms(skill):[canon(raw)],'required')
 }
 for(const skill of skills)if(!used.has(skill)&&forms(skill).some(f=>has(a,f)))add(skill[0],forms(skill),'skill')
 if(!items.length){
  const freq=new Map()
  for(const w of a.split(' '))if(w.length>3&&!STOP.has(w)&&!/^\d/.test(w))freq.set(w,(freq.get(w)||0)+1)
  for(const [w] of [...freq].sort((x,y)=>y[1]-x[1]).slice(0,15))add(w,[w],'word')
 }
 const years=/(\d{1,2})\s*\+?\s*(?:years?|yrs?|سنوات|سنه|اعوام|عاما?)/.exec(plainText(ad))
 return {items,found:items.filter(x=>x.found).length,years:years?+years[1]:0}
}
// Levels: 0 not assessed, 1 absent, 2 partial, 3 documented, 4 tested.
// Documented and tested need evidence; without it they score as partial.
function audit(items,today){
 const rows=items.map(x=>{
  const bare=x.level>2&&!trim(x.evidence),level=bare?2:x.level
  return {...x,bare,scored:level,overdue:!!x.due&&x.due<today&&level<4}
 })
 const rated=rows.filter(r=>r.level),score=list=>list.length?Math.round(list.reduce((s,r)=>s+r.scored-1,0)*100/(list.length*3)):null
 const rank=r=>(r.critical?0:10)+(r.overdue?0:1)+r.scored
 return {rows,rated:rated.length,score:score(rated),bare:rows.filter(r=>r.bare).length,overdue:rows.filter(r=>r.overdue).length,area:a=>score(rated.filter(r=>r.area===a)),plan:rated.filter(r=>r.scored<4).sort((x,y)=>rank(x)-rank(y))}
}
const api={trim,numeric,round,id,isActive,duplicates,clock,day,punches,summaries,payroll,lines,budget,canon,has,match,audit,PAY}
if(typeof module==='object'&&module.exports)module.exports=api
else root.hubCore=api
})(globalThis)
