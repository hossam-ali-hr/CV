const assert=require('node:assert/strict'),dir=process.cwd()+'/assets/js/'
const {settle}=require(dir+'eos-core.js'),{calculate}=require(dir+'entitlements-core.js')
let count=0
for(let start of ['2019-01-31','2020-02-29','2024-01-01','2025-01-01','2025-06-30']){
 for(let n of [1,29,364,365,366,729,730,731,1825,3651]){
  const end=new Date(Date.parse(start)+(n-1)*864e5).toISOString().slice(0,10)
  const basic=3000
  const a=settle({start,end,basic})
  const b=calculate({calculationMode:'eos',serviceStart:start,asOf:end,basic,housing:0,transport:0,other:0,leaveBasis:'hire',under5:21,after5:28,eosDays:21,extraDays:0,opening:0,taken:0,adjustment:0})
  const expected=n<365?0:Math.round(210000*n/365)/100
  assert.equal(a.net,expected);assert.equal(Math.round(b.eos*100)/100,expected);count++
 }
}
assert.throws(()=>settle({start:'2026-01-01',end:'2026-01-31',basic:1000,excludedDays:32}))
global.window=global;require(dir+'workforce-data.js')
let d=WorkforceSample.create(),m=WorkforceSample.movement(d),a=d.emps.filter(e=>e.join<new Date(2026,0,1)&&(!e.exit||e.exit>=new Date(2025,11,31))).length
for(let x of m){assert.equal(x.close,a+x.joins-x.exits);a=x.close}
for(let [i,l] of d.leaves.entries()){
 assert(l.start>=d.emps.find(e=>e.id===l.id).join)
 assert(!d.leaves.some((k,j)=>j<i&&l.id===k.id&&k.start<=l.end&&l.start<=k.end))
}
console.log(count,'EOS cases; 12 months; leave records:',d.leaves.length)
const C=require(dir+'comp-core.js')
const policy={bands:C.bands(3500,25,20),raise:5,promo:12,months:12,threshold:10,floor:0,limit:false}
assert.deepEqual(policy.bands[3],[546875,683594,820313])
const row={id:'A001',job:'Tech',co:'A',dept:'IT',basic:4000,allow:850,g:'G2'}
const cases=[3200,4000,4050,4100,4200,6500,3850,4150,4200,4300,4600,5100].map((basic,i)=>({...row,id:'ID'+i,basic,g:i<6?2:3,to:i===1?3:0}))
const salaries=C.validate(cases)
const ref=C.market('Tech',[3500,4250,5000],'Test')
const plan=C.analyze(salaries,policy,new Map([[C.key('Tech'),ref]]))
assert.equal(plan.total.now,6245000)
assert.equal(plan.total.cost,3471000)
assert.equal(plan.total.next,6534250)
assert.equal(plan.total.flags,3)
assert.equal(plan.total.outliers,3)
assert.equal(plan.total.market,12)
assert.equal(plan.total.promoted,1)
assert.equal(plan.detail[1].next,448000)
assert.equal(plan.comparisons[0].lo.mid,407500)
assert.equal(plan.comparisons[0].hi.mid,425000)
assert(plan.comparisons[0].compressed&&plan.comparisons[0].overlap)
assert.equal(C.analyze(C.validate([{...row,g:0}]),policy).total.missing,1)
assert.equal(C.analyze(C.validate([{...row,basic:9000}]),{...policy,limit:true}).total.cost,0)
assert.equal(C.analyze(C.validate([{...row,n:4,basic:4800,g:4}]),{...policy,raise:0,floor:1}).total.cost,3210000)
assert.equal(C.analyze(C.validate([row]),policy).detail[0].gap,null)
assert.throws(()=>C.validate([row,row]),/duplicate/)
assert.throws(()=>C.validate([{...row,to:2}]),/promotion/)
assert.throws(()=>C.validate([{...row,g:9}]),/grade/)
assert.throws(()=>C.market('Tech',[10,8,9],'Test'),/market/)
const fs=require('node:fs')
const X=require(dir+'../vendor/xlsx-0.20.3.full.min.js')
const wb=X.read(fs.readFileSync(dir+'../templates/HR-Toolkit-Pro-Sample.xlsx'),{type:'buffer'})
const parsed=C.importData(X,wb)
assert.equal(parsed.rows.length,16)
assert.equal(C.analyze(parsed.rows,policy).total.now,9780000)
for(const lang of ['ar','en'])for(const page of ['tools/salary-scale','projects/workforce-lab']){
 const s=fs.readFileSync(lang+'/'+page+'.html','utf8')
 for(const name of ['comp-core.js','comp.js','comp.css','id="comp-root"'])assert(s.includes(name),page+' missing '+name)
}
console.log('Compensation, Excel import and bilingual entry points passed')
// Compare the rate search with a complete independent grid, including caps.
for(const floor of [0,1,2])for(const limit of [false,true]){
 const p={...policy,limit,floor,months:7}
 const costs=Array.from({length:10001},(_,i)=>cases.reduce((sum,r)=>{
  const band=p.bands[(r.to||r.g)-1],base=100*r.basic
  const raw=Math.round(base*(10000+(r.to?1200:i))/10000)
  const target=Math.max(raw,floor?band[floor-1]:0)
  return sum+7*Math.max(0,Math.min(target,limit?band[2]:Infinity)-base)
 },0))
 for(const budget of [1,costs[0],costs[478]+1,costs[6571]-1,costs[10000]+200]){
  const fit=C.fit(salaries,{...p,budget})
  if(budget<costs[0])assert.equal(fit.shortfall,costs[0]-budget)
  else if(costs[0]===costs.at(-1))assert(fit.fixed)
  else{
   const best=costs.findLast(v=>v<=budget)
   assert.equal(fit.rate,costs.indexOf(best)/100)
   assert.equal(fit.balance,budget-best)
   assert.equal(C.analyze(salaries,{...p,raise:fit.rate}).total.cost,best)
  }
 }
 const parts=C.breakdown(salaries,p)
 assert.equal(parts.general+parts.promotions+parts.floor-parts.cap,parts.cost)
 assert.equal(parts.cost,C.analyze(salaries,p).total.cost)
}
assert.equal(C.fit(salaries,{...policy,budget:0}),null)
assert(C.fit(C.validate([{...row,to:3}]),{...policy,budget:1000000}).fixed)
console.log('Budget comparison passed against exhaustive rate search')
// Annual run rates include fixed allowances. Only basic pay compounds in years 2–3.
const team=C.validate([{...row,basic:4000,allow:1000,n:100}])
const setup=[2027,2000,5,0,10,10,null,7000000,0,10,null,0,0,10,80,0]
const active={...policy,months:6},alternative={...active,raise:10}
const projection=C.forecast(team,active,alternative,setup)
assert.deepEqual(projection.years.map(y=>[y.opening,y.target,y.exits,y.replacement,y.expansion,y.close,y.excess]),[
 [100,110,10,10,10,110,0],[110,110,11,11,0,110,0],[110,80,11,0,0,99,19]])
assert.equal(projection.years[0].plans[0].cost,(105*(5000*6+5200*6)+20*2000)*100)
assert.equal(projection.years[0].plans[1].balance,(7000000-105*(5000*6+5400*6)-20*2000)*100)
assert.equal(projection.years[1].plans[0].payroll,110*5410*12*100)
assert.equal(projection.years[2].plans[0].payroll,104.5*5410*12*100)
assert.deepEqual(projection.costs,[2041334000,2107988000])
assert.equal(projection.hires,projection.expansion+projection.replacement)
assert.equal(projection.closing,100+projection.hires-projection.exits)
const stopped=C.forecast(team,active,active,[2028,0,0,0,-100,100,null,0,0,0,null,0,0,0,12,0])
assert.deepEqual(stopped.years.map(y=>y.close),[0,0,12])
assert.equal(stopped.years[1].plans[0].cost,0)
assert.throws(()=>C.validateHorizon(setup.with(5,101)),/horizon/)
assert.throws(()=>C.validateHorizon(setup.with(6,-1)),/horizon/)
assert.throws(()=>C.validateHorizon(setup.with(6,1.5)),/horizon/)
const sampleBook=X.utils.book_new()
X.utils.book_append_sheet(sampleBook,X.utils.aoa_to_sheet([['Employee ID','Company','Department','Job title','Basic QAR','Allowances QAR'],['EMP','A','IT','Analyst',4000,1000]]),'Employees')
X.utils.book_append_sheet(sampleBook,X.utils.aoa_to_sheet([C.horizonFields,setup]),'Planning inputs')
assert.deepEqual(C.importData(X,X.read(X.write(sampleBook,{type:'buffer',bookType:'xlsx'}),{type:'buffer'})).horizon,setup)
console.log('Three-year staffing, payroll, budget and Excel round-trip passed')

// Also run on push and pull requests through the existing read-only CI job.
const digest=require('node:crypto').createHash('sha256')
digest.update(fs.readFileSync(dir+'../vendor/xlsx-0.20.3.full.min.js'))
assert.equal(digest.digest('hex'),'cc015130aa8521e7f088f88898eba949ccdcbfb38df0bd129b44b7273c3a6f41')
require('node:child_process').execFileSync('python3',['scripts/security_policy.py'],{stdio:'inherit'})
