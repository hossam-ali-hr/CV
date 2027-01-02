'use strict'
importScripts('/assets/js/book-guard.js','/assets/vendor/xlsx-0.20.3.full.min.js')
onmessage=({data})=>{
 try{
  const sheets=['Employees','Payroll Run','Attendance','Punches','Documents','Entitlements']
  const wb=BookGuard.bounds(XLSX,XLSX.read(data,{type:'array',cellHTML:false,cellFormula:false,sheets}))
  const result={toolkit:false}
  for(const name of sheets){
   const ws=wb.Sheets[name]
   if(!ws)continue
   const raw=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:null})
   const norm=x=>String(x??'').split('\n')[0].trim()
   const start=raw.slice(0,8).findIndex(row=>row.some(v=>norm(v)==='Employee ID'))
   if(start<0)throw {error:'header',sheet:name}
   if(name==='Employees')result.toolkit=start===7
   const headers=raw[start].map(norm)
   result[name]=raw.slice(start+1).flatMap((r,i)=>{
    const obj=Object.assign(Object.create(null),{row:i+start+2})
    headers.forEach((k,j)=>{if(k&&!['constructor','prototype','__proto__'].includes(k)&&!Object.hasOwn(obj,k))obj[k]=r[j]})
    if(!norm(obj['Employee ID'])&&!(name==='Employees'&&norm(obj.Name))&&!(name==='Documents'&&norm(obj.Document))&&!(start===0&&r.some(v=>norm(v))))return []
    return [obj]
   })
  }
  if(!sheets.some(k=>wb.Sheets[k]))throw {error:'sheets'}
  if(!sheets.some(k=>result[k]?.length))throw {error:'empty'}
  postMessage({result})
 }catch(x){postMessage({error:x?.message==='bookLimit'?'bookLimit':x?.error||(/password/i.test(x?.message)?'password':'file'),sheet:x?.sheet||''})}
}
