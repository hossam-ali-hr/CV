import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
 for lang,w in [('ar',390),('en',1440)]:
  ctx=b.new_context(viewport=dict(width=w,height=890),reduced_motion='reduce')
  ctx.route('https://**/*',lambda r:r.abort())
  ctx.set_default_timeout(5500)
  errors=[]
  ctx.on('page',lambda page:page.on('pageerror',lambda e:errors.append(str(e))))
  t=ctx.new_page()
  t.on('dialog',lambda d:d.accept())
  t.goto('http://127.0.0.1:8822/'+lang+'/tools/hub.html')
  t.screenshot(path='/tmp/hub'+lang+'.png')
  print(lang,errors,t.inner_text('#src'),flush=True)
  def go(k):
   if w<880:t.select_option('#modules select',k)
   else:t.click('[data-k="'+k+'"]')
   t.wait_for_function("k=>document.querySelector('#modules .active')?.dataset.k===k",arg=k)
   assert t.evaluate("document.body.scrollWidth")<=w,(k,t.evaluate("document.body.scrollWidth"))
   assert not errors,errors
  def run():t.click('#task .go')
  go('time');assert t.locator('.metrics b').all_text_contents()==['14','0.83','1']
  go('pay');assert t.locator('.metrics b').first.inner_text()=='2'
  go('structure');assert t.locator('.metrics b').first.inner_text()=='3'
  go('move');t.fill('#to','Marketing');t.fill('#raise','-100');run();assert '-1,200' in t.inner_text('#answer')
  go('budget');assert t.locator('tbody tr').count()==12
  go('succession');run();assert t.locator('tbody tr').count()==1
  go('letters');run();assert 'Nora' in t.inner_text('#answer')
  go('job');t.fill('#role','Test');t.fill('#reports','CEO');run();assert 'CEO' in t.inner_text('#answer')
  for k in ['audit','maturity']:
   go(k);assert t.locator('#task select').count()==40
   t.select_option('#c00','4');run();assert '1/40' in t.inner_text('#answer')
  go('offers');t.fill('#salaryB','5000');run();assert '60,000' in t.inner_text('#answer')
  go('match');t.fill('#cv','Excel');t.fill('#vacancy','Excel Payroll');run();assert '50%' in t.inner_text('#answer')
  go('interview');t.fill('#story00','Case');run();assert '1 / 4' in t.inner_text('#answer')
  go('terms');assert '300' in t.inner_text('#answer')
  go('data')
  t.set_input_files('#book','assets/templates/HR-Toolkit-Pro-Sample.xlsx')
  t.wait_for_function("!document.querySelector('#upload').disabled")
  print(t.inner_text('#src'),t.inner_text('#msg'),flush=True)
  assert '16' in t.inner_text('#src')
  go('time');print(t.inner_text('.metrics'))
  go('pay');print(t.inner_text('.metrics'))
  with ctx.expect_page() as win:t.click('#dashboard')
  dest=win.value
  dest.wait_for_function("document.querySelector('#wf-big')?.textContent==='16'")
  assert not errors,errors
  dest.on('dialog',lambda d:d.accept())
  with ctx.expect_page() as returned:
   if w<980:dest.select_option('#suite-menu select','hub')
   else:dest.click('#suite-menu a[href*="hub.html"]')
  returned.value.wait_for_function("document.getElementById('src')?.textContent.includes('16')")
  from openpyxl import Workbook,load_workbook
  from io import BytesIO
  wb=Workbook()
  sheet=wb.active;sheet.title='Employees'
  sheet.append(['Employee ID','Name','Manager ID'])
  sheet.append(['1','Person A','2'])
  sheet.append(['2','Person B','1'])
  sh=wb.create_sheet('Punches')
  sh.append(['Employee ID','Date','In','Out'])
  for i in range(55):sh.append([str(i),'2026-12-01','22:15','06:30'])
  sh.append(['1','2026-12-01','22:00','06:00'])
  buf=BytesIO();wb.save(buf)
  t.set_input_files('#book',dict(name='check.xlsx',mimeType='application/octet-stream',buffer=buf.getvalue()))
  t.wait_for_function("!document.querySelector('#upload').disabled")
  go('structure');assert t.locator('.metrics b').last.inner_text()=='2'
  go('time');t.fill('#start','22:00');t.fill('#end','06:00');run()
  assert t.locator('.metrics b').all_text_contents()==['270','27','2']
  with t.expect_download() as done:t.click('#download')
  assert load_workbook(BytesIO(done.value.path().read_bytes())).active.max_row==57
  assert not errors,errors
  print(lang,'OK')
  ctx.close()
