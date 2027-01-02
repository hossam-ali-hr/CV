"""Run from repository root with Playwright and a local HTTP server on 8822."""
import os
from browser_wait import wait_until
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--disable-gpu'])
    for lang,width in [('ar',390),('en',1440)]:
        page=browser.new_page(viewport=dict(width=width,height=850),reduced_motion='reduce')
        page.set_default_timeout(6500)
        page.route('https://**/*',lambda route:route.abort())
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.goto(f'http://127.0.0.1:8822/{lang}/projects/workforce-lab.html')
        def navigate(k):
            if width<981:
                page.select_option('#suite-menu select',k)
            else:
                page.click(f'[data-space="{k}"]')
        assert not page.is_visible('#comp') and not page.is_visible('#wf-main')
        assert page.text_content('#wf-big')=='440'
        navigate('forecast')
        assert page.evaluate('document.body.scrollWidth')<=width
        assert '13.4' in page.inner_text('#wf-forecast'),page.inner_text('#wf-forecast')
        navigate('report')
        page.click('#wf-ai')
        wait_until(page,"!document.querySelector('#wf-ai').disabled")
        assert page.inner_text('#wf-draft')
        navigate('overview')
        page.select_option('#wf-co','Company A')
        page.select_option('#wf-compare','Company B')
        assert page.text_content('#wf-big')=='118' and '92' in page.inner_text('#wf-kpis')
        page.select_option('#wf-dept','Facilities')
        assert page.text_content('#wf-big')=='42' and page.evaluate('compFeed().rows.length')==42
        navigate('comp')
        assert page.is_visible('#cp-policy') and not page.is_visible('#cp-horizon')
        navigate('cp-horizon')
        assert not page.is_visible('#cp-policy') and page.is_visible('#cp-horizon')
        navigate('overview')
        assert page.evaluate('compFeed().rows.length')==42
        page.click('#wf-reset')
        page.click('#wf-kpis [data-tab=docs]')
        assert page.text_content('#wf-big')=='55'
        page.click('#wf-next')
        assert '13' in page.inner_text('#wf-register span')
        with page.expect_download() as download:
            page.click('#wf-docfile')
        assert len(download.value.path().read_text().splitlines())==56
        for tab in ['pay','leave','owed','people']:
            page.click('#wf-t-'+tab)
        page.set_input_files('#wf-file','assets/templates/HR-Toolkit-Pro-Sample.xlsx')
        wait_until(page,"!document.querySelector('#wf-file').disabled")
        assert page.text_content('#wf-big')=='16' and '97,311.78' in page.inner_text('#wf-kpis')
        navigate('forecast')
        page.set_input_files('#wf-prior','assets/templates/HR-Toolkit-Pro-Sample.xlsx')
        wait_until(page,"!document.querySelector('#wf-loadprior').disabled")
        assert page.inner_text('#wf-priorstatus') and not page.is_visible('#wf-clearprior')
        import zipfile,io,re
        buf=io.BytesIO()
        with zipfile.ZipFile('assets/templates/HR-Toolkit-Pro-Sample.xlsx') as src,zipfile.ZipFile(buf,'w') as dst:
            for name in src.namelist():
                data=src.read(name)
                if name=='xl/worksheets/sheet9.xml':
                    data=re.sub(rb'(<c r="C7"[^>]*>.*?<v>)46357(</v>)',rb'\g<1>46327\2',data)
                    data=data.replace(b'<v>9000</v>',b'<v>8900</v>',1).replace(b'<v>12300</v>',b'<v>12200</v>',2)
                dst.writestr(name,data)
        page.set_input_files('#wf-prior',dict(name='prior.xlsx',mimeType='application/octet-stream',buffer=buf.getvalue()))
        wait_until(page,"!document.querySelector('#wf-loadprior').disabled")
        assert '+100 QAR' in page.inner_text('#wf-variance'),page.inner_text('#wf-priorstatus')
        navigate('report')
        page.evaluate("""Object.defineProperty(window,'LanguageModel',{configurable:true,value:{
          availability:async()=> 'available',create:async()=>({prompt:async text=>{window.sent=text;return 'TEST DRAFT'},destroy(){}})
        }})""")
        page.click('#wf-ai')
        assert 'TEST DRAFT' in page.inner_text('#wf-draft')
        assert 'netChangeQAR":100' in page.evaluate('window.sent') and 'E001' not in page.evaluate('window.sent')
        navigate('forecast')
        page.click('#wf-clearprior')
        assert not page.inner_text('#wf-draft')
        if lang=='en':
            page.add_script_tag(url='/assets/vendor/xlsx-0.20.3.full.min.js')
            for count in [500,5000,10000,-1]:
                elapsed=page.evaluate("""async n=>{
                  const X=window.XLSX,wb=X.utils.book_new()
                  const sheet=(name,rows)=>X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(rows),name)
                  sheet('Settings',[['Report date in use',46387]])
                  sheet('Employees',[...Array(7).fill([]),['Employee ID','Join date','Company','Department','Status','Basic QAR','Gross QAR','Job title'],
                    ...Array.from({length:n<0?2:n},(_,i)=>['E'+(n<0?0:i),43300,'A','Ops','Active',1500,2000,'Driver'])])
                  const f=new File([X.write(wb,{type:'array',bookType:'xlsx'})],'test.xlsx'),input=document.querySelector('#wf-file'),dt=new DataTransfer()
                  dt.items.add(f);input.files=dt.files
                  const start=performance.now()
                  await input.onchange({target:input})
                  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
                  return performance.now()-start
                }""",count)
                if count>0:
                    assert page.text_content('#wf-big')==f'{count:,}'
                    print(count,round(elapsed),'ms',flush=True)
                else:
                    assert 'Duplicate' in page.inner_text('#wf-msg') and page.text_content('#wf-big')=='10,000'
        assert not errors,errors
        print(lang,'passed')
