"""Serve the site on 8822. Set CHROME to a Chromium executable."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
 for lang,width in [('ar',390),('en',1440)]:
  ctx=b.new_context(viewport={'width':width,'height':960},reduced_motion='reduce')
  ctx.set_default_timeout(5500)
  ctx.route('https://**/*',lambda r:r.abort())
  errors=[]
  ctx.on('page',lambda pg:pg.on('pageerror',lambda e:errors.append(e.message)))
  t=ctx.new_page()
  url='http://127.0.0.1:8822/'+lang+'/projects/'
  t.goto(url+'org-chart.html')
  t.screenshot(path='/tmp/org-'+lang+'.png')
  print(lang,t.inner_text('#facts'),flush=True)
  assert t.evaluate('document.body.scrollWidth')<=width
  assert t.locator('.branches .person').count()==4
  t.click('#outline')
  assert t.locator('.tree .row').count()==38
  t.pdf(path='/tmp/tree-'+lang+'.pdf')
  t.click('[data-fold=E001]')
  assert t.locator('.tree .row').count()==1
  t.click('#outline')
  t.click('[data-id=E002]')
  t.click('[data-action=edit]')
  t.select_option('[name=manager]','E003')
  t.click('#form button[type=submit]')
  assert t.inner_text('#error')
  t.click('#cancel')
  t.click('[data-action=add]')
  t.fill('[name=id]','E001')
  t.fill('[name=name]','Duplicate')
  t.click('#form button[type=submit]')
  assert t.inner_text('#error')
  t.fill('[name=id]','TEST')
  t.fill('[name=name]','Test person')
  t.click('#form button[type=submit]')
  assert 'Test person' in t.inner_text('.focus')
  t.click('[data-action=edit]')
  t.select_option('[name=manager]','E001')
  t.click('#form button[type=submit]')
  assert t.locator('#chain [data-id=E002]').count()==0
  t.click('#undo')
  assert t.locator('#chain [data-id=E002]').count()==1
  t.on('dialog',lambda d:d.accept())
  def roundtrip(t):
   with t.expect_download() as d:t.click('#save')
   t.set_input_files('#file',dict(name='org.xlsx',mimeType='application/octet-stream',buffer=d.value.path().read_bytes()))
   t.wait_for_function("document.querySelector('#undo').disabled && !document.querySelector('#notice').textContent && !document.querySelector('#source').textContent.includes('Unsaved')")
  roundtrip(t)
  t.fill('#search','Test person')
  t.click('[data-id=TEST]')
  assert t.locator('#chain [data-id=E002]').count()==1
  t.goto(url+'workforce-lab.html')
  t.set_input_files('#wf-file','assets/templates/HR-Toolkit-Pro-Sample.xlsx')
  t.wait_for_function("!document.querySelector('#wf-file').disabled")
  with ctx.expect_page() as dest:
   if width<980:t.select_option('#suite-menu select','org')
   else:t.click('#suite-menu [href*="org-chart"]')
  tab=dest.value
  tab.wait_for_selector('[data-action=review]')
  assert tab.locator('#facts b').first.inner_text()=='16'
  assert '16' in tab.inner_text('[data-action=review]')
  assert not errors,errors
  print(lang,'passed')
  ctx.close()
