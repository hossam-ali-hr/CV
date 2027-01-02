"""Serve the site on 8822. Set CHROME to a Chromium executable."""
import os
from io import BytesIO
from openpyxl import Workbook, load_workbook
from playwright.sync_api import sync_playwright
TOOLS='home data time pay letters structure move succession budget job audit maturity offers match interview terms'.split()
def book(**sheets):
 wb=Workbook();wb.remove(wb.active)
 for n,rows in sheets.items():
  s=wb.create_sheet(n.replace('_',' '))
  for r in rows:s.append(r)
 b=BytesIO();wb.save(b);return dict(name='check.xlsx',mimeType='application/octet-stream',buffer=b.getvalue())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
 for lang,w in [('ar',390),('en',1440)]:
  ctx=b.new_context(viewport=dict(width=w,height=900),reduced_motion='reduce')
  ctx.route('https://**/*',lambda r:r.abort())
  ctx.set_default_timeout(15000)
  errors=[]
  def watch(page):
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('console',lambda m:errors.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None)
  ctx.on('page',watch)
  t=ctx.new_page();t.on('dialog',lambda d:d.accept())
  t.goto('http://127.0.0.1:8822/'+lang+'/tools/hub.html')
  def go(k):
   if w<880:t.select_option('#modules select',k)
   else:t.click('#modules [data-k="'+k+'"]')
   t.wait_for_function("k=>document.querySelector('#workspace').dataset.tool===k",arg=k)
   assert t.evaluate("document.documentElement.scrollWidth")<=w,(k,'overflow')
   assert not errors,(k,errors)
  def m():return t.locator('.metrics b').all_text_contents()
  def shot(k):t.screenshot(path='/tmp/hub-'+lang+'-'+k+'.png')
  def load(f):
   t.set_input_files('#book',f);t.wait_for_function("!document.querySelector('#upload').disabled")
  for k in TOOLS:go(k);shot(k)
  # Example data: independently worked totals
  go('home');assert t.locator('.cards b').all_text_contents()==['1','1','6','1'],t.locator('.cards b').all_text_contents()
  go('time');assert m()==['44','45','5.33','1'],m()
  t.select_option('#mode','full');assert m()[0]=='64',m()
  t.select_option('#group','person');assert t.locator('tbody tr').count()==5
  go('pay');assert m()==['6','1','11','100'],m()
  go('structure');assert m()[4]=='1',m()
  go('move');t.fill('#to','New');t.fill('#raise','-100');assert '-1,200' in t.inner_text('#answer')
  go('budget');assert t.locator('tbody tr').count()==12
  before=m();t.select_option('#basis','gross');assert m()!=before
  go('succession');t.select_option('#backup','E02');t.fill('#development','Shadowing');t.click('.go');assert t.locator('tbody tr').count()==1
  t.select_option('#backup','');t.click('.go');assert t.locator('tbody tr').count()==1 and m()==['1','0','1']
  t.click('#drop');assert t.locator('tbody tr').count()==0
  t.select_option('#backup','E02');t.click('.go')
  go('letters');t.select_option('#kind','pay');assert '28,000' in t.inner_text('.doc')
  t.select_option('#person','E13');assert t.locator('.doc').count()==0
  t.select_option('#kind','past');assert ('04/07/2021' if lang=='ar' else '4 July 2021') in t.inner_text('.doc')
  t.pdf(path='/tmp/letter-'+lang+'.pdf')
  go('job');t.select_option('#preset','pay');assert 'WPS' in t.inner_text('.doc') or 'حماية' in t.inner_text('.doc');shot('job')
  go('audit');assert t.locator('#task select').count()==45
  t.select_option('#c00','4');assert m()[:3]==['1 / 45','33%','1'],m()
  t.fill('#c00e','Signed matrix');assert m()[1:3]==['100%','0'],m()
  t.select_option('#c01','1');t.fill('#c01d','2020-01-01');assert m()[3]=='1';shot('audit')
  go('maturity');t.select_option('#m0','2');t.select_option('#m4','5');assert m()==['2 / 9','3.5 / 5','1'],m();shot('maturity')
  go('offers');t.fill('#salaryA','4000');t.fill('#salaryB','5000');t.fill('#hoursB','70');assert '12,000' in t.inner_text('.verdict');shot('offers')
  go('match');t.fill('#cv','خبرة في الرواتب و Excel');t.fill('#vacancy','Payroll, Excel, WPS and labour law. 5 years');assert m()==['50%','2 / 4',m()[2]] and '5' in m()[2],m();shot('match')
  go('interview');t.fill('#story0_0','We found a pay gap in June');assert m()[0]=='7'
  t.select_option('#pick','3');assert t.locator('#story3_0').count()==1
  go('terms');assert m()==['300','52'],m()
  t.fill('#find','الاجور');assert t.locator('tbody tr').count()>=1
  # Session round trip after a reset
  with t.expect_download() as d:t.click('#keep')
  raw=d.value.path().read_bytes();assert b'Reem' not in raw and 'ريم'.encode() not in raw
  t.click('#demo');go('offers');assert t.input_value('#salaryB')=='0'
  t.set_input_files('#session',dict(name='s.json',mimeType='application/json',buffer=raw));t.wait_for_function("document.querySelector('#salaryB').value==='5000'")
  go('succession');assert t.locator('tbody tr').count()==1
  go('data');t.set_input_files('#session',dict(name='s.json',mimeType='application/json',buffer=b'{}'));t.wait_for_function("document.querySelector('#msg').textContent");assert 'صالح' in t.inner_text('#msg') or 'valid' in t.inner_text('#msg')
  # HR Toolkit sample and hand-over both ways
  load('assets/templates/HR-Toolkit-Pro-Sample.xlsx');assert '16' in t.inner_text('#src')
  for k in TOOLS:go(k)
  go('home');shot('toolkit');print(lang,'toolkit',t.locator('.cards b').all_text_contents())
  go('pay');print(t.locator('.chips').all_inner_texts())
  with ctx.expect_page() as win:t.click('#dashboard')
  dest=win.value;dest.wait_for_function("document.querySelector('#wf-big')?.textContent==='16'")
  dest.on('dialog',lambda d:d.accept())
  with ctx.expect_page() as back:
   if w<980:dest.select_option('#suite-menu select','hub')
   else:dest.click('#suite-menu a[href*="hub.html"]')
  back.value.wait_for_function("document.getElementById('src')?.textContent.includes('16')")
  # Hub template filled in, and workbooks with faults
  wb=load_workbook('assets/templates/HR-Hub-Template-'+lang.upper()+'.xlsx');e=wb['Employees']
  for i,v in enumerate(['007','Test','Co','HR','Officer',None,5000,7000,'Active']):e.cell(2,i+1).value=v
  buf=BytesIO();wb.save(buf);load(dict(name='tpl.xlsx',mimeType='application/octet-stream',buffer=buf.getvalue()))
  assert ' 1 ' in t.inner_text('#src'),t.inner_text('#src')
  go('data');assert '007' in t.inner_text('tbody') and m()[:2]==['1','0'],m()
  load(book(Employees=[['Code','Name'],['1','A']]));assert 'Employees' in t.inner_text('#msg')
  load(book(Other=[['x']]));assert 'Payroll Run' in t.inner_text('#msg')
  load(dict(name='x.xlsx',mimeType='application/octet-stream',buffer=b'nope'));assert t.inner_text('#msg')
  assert '007' in t.inner_text('tbody')
  load(book(Employees=[['Employee ID','Name','Manager ID'],['1','<img src=x onerror=alert(1)>','2'],['2','B','1']],Punches=[['Employee ID','Date','In','Out'],*[[str(i),'2026-12-01','22:15','06:30'] for i in range(55)],['1','2026-12-01','22:00','06:00']]))
  for k in TOOLS:go(k)
  assert t.locator('#content img').count()==0
  go('structure');assert m()[5]=='2',m()
  go('time');t.fill('#start','22:00');t.fill('#end','06:00');assert m()==['270','0','27','2'],m()
  with t.expect_download() as d:t.click('#download')
  assert load_workbook(BytesIO(d.value.path().read_bytes())).active.max_row==57
  assert not errors,errors
  print(lang,'OK');ctx.close()
