"""Smoke test, serve repository root on 8823 and set CHROME if needed."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
 tab=browser.new_page(reduced_motion='reduce')
 tab.route("https://**/*",lambda r:r.abort())
 errs=[]
 tab.on('pageerror',lambda e:errs.append((tab.url,str(e))))
 tab.on('console',lambda m:errs.append((tab.url,m.text)) if 'violates' in m.text.lower() else None)
 base='http://127.0.0.1:8823/'
 files=list(Path('.').rglob('*.html'))
 for f in files:
  if str(f)=='index.html':continue
  tab.goto(base+str(f))
 tab.goto(base+'en/tools/salary-scale.html')
 assert tab.evaluate("""async()=>{
  const file=new File([await (await fetch('/assets/templates/HR-Toolkit-Pro-Sample.xlsx')).blob()],'sample.xlsx')
  const data=await BookGuard.run('/assets/js/book-reader.js',file,buf=>({buf,kind:'comp'}))
  return !!data.Sheets.Employees
 }""")
 assert tab.evaluate("""async()=>{
  try{await BookGuard.run('/assets/js/book-reader.js',new File(['not a workbook'],'empty.xlsx'));return false}
  catch(e){return e.message==='bookLimit'}
 }""")
 print(len(files)-1,'pages',len(errs),'errors',errs[:4])
 assert not errs
