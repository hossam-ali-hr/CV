// Only fixed, non-identifying event names. No analytics provider or cookies.
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href]')
 if(!a)return
 const link=a.getAttribute('href')
 const name=link.includes('/assets/cv/')?'cv_click':link.startsWith('mailto:')?'email_click':link.includes('wa.me/')?'whatsapp_click':link.includes('linkedin.com/')?'linkedin_click':link.includes('workforce-lab.html')?'dashboard_click':link.includes('/tools/')?'tool_click':null
 if(name)(window.dataLayer=window.dataLayer||[]).push({event:name})
})
const renewal=document.querySelector('#renewal-check')
if(renewal){
 const ar=document.documentElement.lang==='ar',out=renewal.querySelector('output')
 renewal.onreset=renewal.oninput=()=>{out.textContent=''}
 renewal.onsubmit=e=>{
  e.preventDefault()
  const [a,b,c,d]=Array.from(renewal.querySelectorAll('input'),x=>x.valueAsNumber)
  if(b>a||d>c){out.textContent=ar?'عدد المتأخر لا يمكن أن يتجاوز المستحق.':'Overdue cannot exceed due.';return}
  const old=b/a*100,now=d/c*100
  out.textContent=ar?'قبل '+old.toFixed(2)+'٪، بعد '+now.toFixed(2)+'٪. التغير بالنقاط المئوية '+(now-old).toFixed(2):'Before '+old.toFixed(2)+'%, after '+now.toFixed(2)+'%. Change in percentage points '+(now-old).toFixed(2)
 }
}
