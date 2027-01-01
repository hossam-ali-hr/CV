/* Currency is integer dirhams internally. Grade 0 means unmapped. */
(function(root){
'use strict'
const clean=x=>String(x??'').trim()
const key=(...v)=>JSON.stringify(v.map(x=>clean(x).toLowerCase()))
const cents=x=>Math.round(x*100)
function check(ok,reason){if(!ok)throw Error(reason)}
function amount(x,zero=false){
 check((typeof x==='number'||typeof x==='string')&&/^\d+(\.\d{1,2})?$/.test(clean(x))&&+x<=1000000&&(zero||+x>0),'amount')
 return cents(+x)
}
function grade(x){
 if(x===0)return 0
 const v=clean(x).toUpperCase().replace(/^G(?=[1-8]$)/,'')
 check(!v||/^[1-8]$/.test(v),'grade')
 return Number(v)
}
function validate(rows){
 check(rows.length>0,'empty')
 const ids=new Set()
 return rows.map((r,i)=>{
  try{
   const id=clean(r.id),co=clean(r.co),dept=clean(r.dept),job=clean(r.job)
   check(id&&co&&dept&&job,'missing')
   check(!ids.has(key(id)),'duplicate');ids.add(key(id))
   const g=grade(r.g),to=grade(r.to),n=r.n??1
   check(Number.isInteger(n)&&n>0&&n<=10000,'count')
   check(!to||(g&&to>g),'promotion')
   return {id,co,dept,job,g,to,n,b:amount(r.basic),a:amount(r.allow??0,true)}
  }catch(e){e.line=r.line??i+2;throw e}
 })
}
function market(job,values,source){
 const v=values.map(x=>amount(x))
 check(clean(job)&&clean(source)&&v[0]<=v[1]&&v[1]<=v[2],'market')
 return {job:clean(job),source:clean(source),v}
}
function bands(base,growth,width){
 return Array.from({length:8},(_,i)=>{
  const mid=cents(base*(1+growth/100)**i),offset=Math.round(width*10)
  return [Math.round(mid*(1000-offset)/1000),mid,Math.round(mid*(1000+offset)/1000)]
 })
}
function group(rows,fn){
 const out=new Map()
 for(const r of rows){const k=fn(r);if(!out.has(k))out.set(k,[]);out.get(k).push(r)}
 return out
}
function summary(rows){
 const sorted=rows.slice().sort((a,b)=>a.b-b.b),n=rows.reduce((s,r)=>s+r.n,0)
 function at(i){for(const r of sorted){if(i<r.n)return r.b;i-=r.n}}
 function q(frac){const t=(n-1)*frac,i=Math.floor(t);return at(i)+(at(Math.ceil(t))-at(i))*(t-i)}
 return {n,low:sorted[0].b,high:sorted.at(-1).b,mid:q(.5),q1:q(.25),q3:q(.75)}
}
// Use exactly the same cents rounding for budgeting, reporting and rate fitting.
function award(r,p,rate){
 const dest=p.bands[(r.to||r.g)-1]
 const raw=Math.round(r.b*(10000+Math.round(rate*100))/10000)
 const next=Math.max(r.b,Math.min(p.limit&&dest?dest[2]:Infinity,Math.max(raw,p.floor&&dest?dest[p.floor===2?1:0]:0)))
 return next
}
function breakdown(rows,p){
 const out={general:0,promotions:0,floor:0,cap:0,cost:0,remaining:0,above:0,benefit:0}
 for(const r of rows){
  const rate=r.to?p.promo:p.raise
  const next=award(r,p,rate)
  const raw=Math.round(r.b*(10000+Math.round(rate*100))/10000)
  const units=r.n*p.months
  out[r.to?'promotions':'general']+=(raw-r.b)*units
  out.floor+=Math.max(next-raw,0)*units
  out.cap+=Math.max(raw-next,0)*units
  const band=p.bands[(r.to||r.g)-1]
  if(band&&next<band[0])out.remaining+=r.n
  if(band&&next>band[2])out.above+=r.n
  if(next>r.b)out.benefit+=r.n
  out.cost+=(next-r.b)*units
 }
 check([out.cost,out.general,out.promotions,out.floor,out.cap].every(Number.isSafeInteger),'amount')
 return out
}
function fit(rows,p){
 if(!p.budget)return null
 const cost=bp=>{
  let total=0
  for(const r of rows)total+=(award(r,p,r.to?p.promo:bp/100)-r.b)*r.n*p.months
  return total
 }
 const minimum=cost(0)
 if(minimum>p.budget)return {shortfall:minimum-p.budget}
 const max=cost(10000)
 if(max===minimum)return {fixed:true}
 let lo=0,hi=10000
 while(lo<hi){
  const mid=Math.ceil((lo+hi)/2)
  if(cost(mid)<=p.budget)lo=mid
  else hi=mid-1
 }
 // When caps bind, show the smallest percentage giving the same funded total.
 const funded=cost(lo)
 let left=0,right=lo
 while(left<right){
  const mid=Math.floor((left+right)/2)
  if(cost(mid)<funded)left=mid+1
  else right=mid
 }
 return {rate:left/100,cost:funded,balance:p.budget-funded}
}
function analyze(rows,policy,markets=new Map()){
 const {bands,raise,promo,months,floor,threshold,limit}=policy
 check(bands.length===8&&[raise,promo,threshold].every(v=>Number.isFinite(v)&&v>=0&&v<=100)&&Number.isInteger(months)&&months>=1&&months<=12,'policy')
 const peers=new Map(),comparisons=[]
 for(const [k,a] of group(rows.filter(r=>r.g),r=>key(r.co,r.dept,r.job,r.g)))peers.set(k,summary(a))
 for(const a of group(rows.filter(r=>r.g),r=>key(r.co,r.dept)).values()){
  const levels=group(a,r=>r.g)
  for(let i=1;i<8;i++)if(levels.has(i)&&levels.has(i+1)){
   const lo=summary(levels.get(i)),hi=summary(levels.get(i+1))
   const gap=100*(hi.mid/lo.mid-1)
   comparisons.push({co:a[0].co,dept:a[0].dept,g:i,lo,hi,gap,overlap:lo.high>=hi.low,compressed:gap+1e-9<threshold})
  }
 }
 const total={n:0,now:0,next:0,missing:0,below:0,above:0,flags:0,outliers:0,market:0,peers:0,promoted:0,remaining:0}
 const detail=rows.map(r=>{
  const p=peers.get(key(r.co,r.dept,r.job,r.g)),m=markets.get(key(r.job)),g=r.to||r.g
  const band=bands[r.g-1],dest=bands[g-1]
  const rate=r.to?promo:raise
  const next=award(r,policy,rate)
  const gap=p&&p.n>=3?100*(r.b/p.mid-1):null
  const flagged=gap!==null&&Math.abs(gap)>threshold+1e-9
  const outlier=p&&p.n>=5&&(r.b<p.q1-1.5*(p.q3-p.q1)||r.b>p.q3+1.5*(p.q3-p.q1))
  const pos=band?(r.b<band[0]?-1:r.b>band[2]?1:0):null
  total.n+=r.n;total.now+=(r.b+r.a)*r.n;total.next+=(next+r.a)*r.n
  if(!g)total.missing+=r.n
  if(pos===-1)total.below+=r.n
  if(pos===1)total.above+=r.n
  if(dest&&next<dest[0])total.remaining+=r.n
  if(flagged)total.flags+=r.n
  if(outlier)total.outliers+=r.n
  if(m)total.market+=r.n
  if(gap!==null)total.peers+=r.n
  if(r.to)total.promoted+=r.n
  return {...r,next,peer:p,gap,flagged,outlier,pos,m,ratio:m?100*r.b/m.v[1]:null,change:(next-r.b)*r.n}
 })
 total.cost=(total.next-total.now)*months
 check(Number.isSafeInteger(total.cost)&&Number.isSafeInteger(total.next),'amount')
 return {total,detail,comparisons}
}
// Three annual periods. Monetary totals are in dirhams; input hire cost and budgets are in QAR.
const horizonFields=['Start year','Cost per hire QAR','Basic growth Y2 %','Basic growth Y3 %',
 ...[1,2,3].flatMap(i=>['Growth %','Exits %','Target','Budget QAR'].map(k=>'Y'+i+' '+k))]
function validateHorizon(v){
 const bounds=[[2000,2097,1],[0,1000000,100],[0,100,100],[0,100,100],
  ...[1,2,3].flatMap(()=>[[-100,100,100],[0,100,100],[0,10000000,1],[0,1e12,100]])]
 check(Array.isArray(v)&&v.length===bounds.length&&bounds.every(([lo,hi,k],i)=>{
  const x=v[i]
  if(i>=4&&i%4===2&&x===null)return true
  return Number.isFinite(x)&&x>=lo&&x<=hi&&Math.abs(x*k-Math.round(x*k))<.0001
 }),'horizon')
 return v
}
function forecast(rows,p,q,settings){
 const [start,hireFee,y2,y3]=validateHorizon(settings)
 const n=rows.reduce((s,r)=>s+r.n,0)
 check(n>0,'empty')
 const ratio=(amount,num,den)=>{
  const result=Number((BigInt(amount)*BigInt(num)+BigInt(Math.floor(den/2)))/BigInt(den))
  check(Number.isSafeInteger(result),'amount')
  return result
 }
 const allowances=rows.reduce((s,r)=>s+r.n*r.a,0)
 const current=rows.reduce((s,r)=>s+r.n*r.b,0)
 const basics=[p,q].map(policy=>rows.reduce((s,r)=>s+r.n*award(r,policy,r.to?policy.promo:policy.raise),0))
 let opening=n
 const years=[]
 for(let i=0;i<3;i++){
  const [growth,attrition,override,budget]=settings.slice(4+4*i,8+4*i)
  const target=override??Math.round(opening*(10000+Math.round(growth*100))/10000)
  const exits=Math.round(opening*Math.round(attrition*100)/10000)
  const retained=opening-exits,hires=Math.max(0,target-retained)
  const expansion=Math.max(0,target-opening),replacement=hires-expansion
  const close=retained+hires,avg=(opening+close)/2
  const recruitment=hires*cents(hireFee)
  const plans=basics.map((base,j)=>{
   if(i)basics[j]=ratio(base,10000+Math.round([0,y2,y3][i]*100),10000)
   const adjustedMonths=i?12:p.months
   const annual=BigInt(allowances)*12n+BigInt(basics[j])*BigInt(adjustedMonths)+BigInt(current)*BigInt(12-adjustedMonths)
   const payroll=ratio(annual,opening+close,2*n),cost=payroll+recruitment
   check(Number.isSafeInteger(cost),'amount')
   return {payroll,cost,balance:budget?cents(budget)-cost:null}
  })
  years.push({year:start+i,opening,target,exits,replacement,expansion,hires,close,excess:close-target,avg,recruitment,plans})
  opening=close
 }
 const sum=f=>years.reduce((s,y)=>s+f(y),0)
 const costs=[0,1].map(j=>sum(y=>y.plans[j].cost))
 check(costs.every(Number.isSafeInteger),'amount')
 return {years,costs,hires:sum(y=>y.hires),exits:sum(y=>y.exits),replacement:sum(y=>y.replacement),expansion:sum(y=>y.expansion),closing:opening}
}

function importData(X,wb){
 const read=name=>X.utils.sheet_to_json(wb.Sheets[name],{header:1,raw:true,defval:null,blankrows:true})
 check(wb.Sheets.Employees,'columns')
 const a=read('Employees'),field=x=>clean(String(x??'').split('\n')[0])
 const h=a.findIndex(row=>row.some(v=>field(v)==='Employee ID'))
 check(h>=0,'columns')
 const headers=a[h].map(field),toolkit=headers.includes('Gross QAR')
 for(const k of ['Employee ID','Company','Department','Job title','Basic QAR',...(toolkit?['Status']:['Allowances QAR'])])check(headers.filter(v=>v===k).length===1,'columns')
 const rows=[]
 for(let i=h+1;i<a.length;i++){
  const r=a[i],get=k=>r[headers.indexOf(k)]
  if(!r.some(x=>clean(x)))continue
  if(toolkit&&!clean(get('Employee ID'))&&!clean(get('Company'))&&!clean(get('Job title'))&&!clean(get('Basic QAR')))continue
  if(headers.includes('Status')){
   const status=clean(get('Status'))
   if(['Left','Future','Inactive','Not started'].includes(status))continue
   if(status!=='Active'){const e=Error('status');e.line=i+1;throw e}
  }
  const basic=get('Basic QAR'),allow=toolkit?Math.round((get('Gross QAR')-basic)*100)/100:get('Allowances QAR')
  if(!toolkit&&!clean(allow)){const e=Error('amount');e.line=i+1;throw e}
  rows.push({id:get('Employee ID'),co:get('Company'),dept:get('Department'),job:get('Job title'),basic,allow,n:toolkit||!clean(get('Count'))?1:Number(get('Count')),g:get('Grade'),to:get('Promote to'),line:i+1})
 }
 const markets=new Map()
 if(wb.Sheets.Market){
  const [head,...data]=read('Market')
  check(['Job title','P25','P50','P75','Source / date'].every((k,i)=>field(head?.[i])===k),'market')
  for(const r of data)if(r.some(v=>clean(v))){
   const m=market(r[0],r.slice(1,4),r[4])
   check(!markets.has(key(m.job)),'market');markets.set(key(m.job),m)
  }
 }
 let settings
 if(wb.Sheets.Scenario){
  const [head,values]=read('Scenario')
  const bounds=[[100,100000,100],[1,60,10],[1,50,10],[0,100,100],[0,100,100],[1,12,1],[0,1e12,100],[0,100,100],[0,2,1],[0,1,1]]
  check(bounds.every(([min,max,unit],i)=>{
   const v=values?.[i]
   return head?.[i]===fields[i]&&Number.isFinite(v)&&v>=min&&v<=max&&Math.abs(v*unit-Math.round(v*unit))<.00001
  }),'policy')
  settings=values.slice(0,10)
  if(head[10]==='B raise %'&&head[11]==='B promotion %'){
   for(const v of [values[10],values[11]]){
    check(Number.isFinite(v)&&v>=0&&v<=100&&Math.abs(v*100-Math.round(v*100))<.00001,'policy')
    settings.push(v)
   }
  }
 }
 let horizon
 if(wb.Sheets['Planning inputs']){
  const [names,vals]=read('Planning inputs')
  check(names&&vals&&horizonFields.every((name,i)=>names[i]===name),'horizon')
  horizon=validateHorizon(horizonFields.map((_,i)=>vals[i]??null))
 }
 return {rows:validate(rows),markets,settings,horizon}
}
const fields=['G1 midpoint','Progression %','Margin %','Raise %','Promotion %','Months','Budget QAR','Threshold %','Floor 0/1/2','Cap 0/1']
const api={forecast,validateHorizon,horizonFields,breakdown,fit,fields,key,validate,market,bands,summary,analyze,importData}
if(typeof module==='object'&&module.exports)module.exports=api
else root.CompCore=api
})(globalThis)
