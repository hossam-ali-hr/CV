"""Serve the site on 8822. Set CHROME to a Chromium executable."""
from browser_wait import wait_until
from playwright.sync_api import sync_playwright
import base64
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
 for lang,width in [('ar',390),('en',1440)]:
  ctx=b.new_context(viewport={'width':width,'height':960},reduced_motion='reduce')
  ctx.set_default_timeout(15000)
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
  t.click('#view-chart')
  assert t.locator('#sheet .node').count()==38
  boxes=t.evaluate("[...document.querySelectorAll('#sheet .node')].map(n=>[n.offsetLeft,n.offsetTop])")
  assert not any(abs(a[0]-b[0])<184 and abs(a[1]-b[1])<78 for i,a in enumerate(boxes) for b in boxes[:i]),'cards overlap'
  t.screenshot(path='/tmp/chart-'+lang+'.png',full_page=True)
  t.pdf(path='/tmp/chart-'+lang+'.pdf',prefer_css_page_size=True)
  with t.expect_download() as d:t.click('#image')
  d.value.save_as('/tmp/chart-'+lang+'-export.png')
  t.select_option('#level','2')
  assert t.locator('#sheet .node').count()==5
  t.select_option('#level','0')
  t.click('[data-fold=E002]')
  assert t.locator('#sheet .node').count()==29
  t.click('#view-tree')
  assert t.locator('.tree .row').count()==38
  t.pdf(path='/tmp/tree-'+lang+'.pdf')
  t.click('[data-fold=E001]')
  assert t.locator('.tree .row').count()==1
  t.click('#view-cards')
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
   wait_until(t,"document.querySelector('#undo').disabled && !document.querySelector('#notice').textContent && !document.querySelector('#source').textContent.includes('Unsaved')")
  roundtrip(t)
  t.fill('#search','Test person')
  t.click('[data-id=TEST]')
  assert t.locator('#chain [data-id=E002]').count()==1
  # Ready-made structures: page gallery and every downloadable workbook.
  t.click('#blank')
  t.wait_for_selector('[data-start=group]')
  t.screenshot(path='/tmp/gallery-'+lang+'.png')
  for key,size in [('small',12),('group',22),('restaurant',16),('contracting',20),('hr',14)]:
   t.click('[data-start='+key+']')
   assert t.locator('#sheet .node').count()==size
   assert t.locator('#facts b').first.inner_text()=='0'
   if key=='group':t.screenshot(path='/tmp/group-'+lang+'.png',full_page=True)
   t.set_input_files('#file','assets/templates/org/Org-Chart-'+key.title()+'-'+lang.upper()+'.xlsx')
   wait_until(t,"document.querySelector('#source').textContent.match(/Local|محلي/)")
   assert str(size) in t.inner_text('.gaps'),key
   t.click('#blank')
  t.click('[data-start=blank]')
  assert t.input_value('[name=id]')=='E001'
  t.check('#gap')
  t.fill('[name=job]','Driver')
  t.click('#form button[type=submit]')
  assert t.locator('.focus mark').count()==1
  # Import faults name the worksheet row.
  book=t.evaluate('''()=>{const X=XLSX,w=X.utils.book_new();X.utils.book_append_sheet(w,X.utils.aoa_to_sheet([['Employee ID','Name','Manager ID'],['1','A',''],[],['1','B',''],['3','','1']]),'Org Chart');return X.write(w,{type:'base64'})}''')
  t.set_input_files('#file',dict(name='bad.xlsx',mimeType='application/octet-stream',buffer=base64.b64decode(book)))
  wait_until(t,"document.querySelector('#notice').textContent")
  assert '4 ·' in t.inner_text('#notice') and '5 ·' in t.inner_text('#notice'),t.inner_text('#notice')
  t.goto(url+'workforce-lab.html')
  t.set_input_files('#wf-file','assets/templates/HR-Toolkit-Pro-Sample.xlsx')
  wait_until(t,"!document.querySelector('#wf-file').disabled")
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
