'use strict'
importScripts('/assets/js/book-guard.js','/assets/vendor/xlsx-0.20.3.full.min.js')
onmessage=({data:{buf,kind}})=>{
 try{
  const org=kind==='org',sheets=org?['Employees','Org Chart']:['Employees','Market','Scenario','Planning inputs']
  const wb=BookGuard.bounds(XLSX,XLSX.read(buf,{type:'array',sheets,cellHTML:false,cellFormula:false,cellText:org}))
  const result={Sheets:{}}
  for(const k of sheets)if(wb.Sheets[k])result.Sheets[k]=wb.Sheets[k]
  postMessage({result})
 }catch(e){postMessage({error:e.message==='bookLimit'?'bookLimit':'read'})}
}
