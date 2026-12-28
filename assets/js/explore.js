(() => {
 'use strict';
 const ar=document.documentElement.lang==='ar',t=(a,b)=>ar?a:b;
 const home=ar?'/CV/ar/':'/CV/en/';
 const header=document.querySelector('.site-header .nav');
 if(!header)return;
 const icon=(path)=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
 const lens=icon('<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>');
 const mark=icon('<path d="M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5Z"/>');
 const close=icon('<path d="m6 6 12 12M18 6 6 18"/>');
 const btn=document.createElement('button');
 btn.className='explore-trigger';btn.type='button';btn.setAttribute('aria-haspopup','dialog');
 btn.setAttribute('aria-label',t('بحث في الموقع والمحفوظات','Search site and saved pages'));
 btn.innerHTML=lens+'<span>'+t('بحث','Search')+'</span>';
 header.insertBefore(btn,header.querySelector('.language-link'));
 const dialog=document.createElement('dialog');
 dialog.className='finder';dialog.setAttribute('aria-label',btn.getAttribute('aria-label'));
 const names=[t('الكل','All'),t('الأدوات','Tools'),t('المشروعات','Projects'),t('المقالات','Reading'),t('محفوظاتي','Saved')];
 const placeholder=t('ابحث بالعربية أو الإنجليزية…','Search in English or Arabic…');
 dialog.innerHTML='<div class="findline">'+lens+'<input type="search" autocomplete="off" autofocus placeholder="'+placeholder+'" aria-label="'+placeholder+'"><button type="button" aria-label="'+t('إغلاق','Close')+'">'+close+'</button></div><div class="findtabs">'+names.map((n,i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+n+'</button>').join('')+'</div><div class="found-count" role="status"></div><div class="matches"></div><div class="findfoot">'+t('استخدم رمز الحفظ للاحتفاظ بالصفحة في هذا المتصفح.','Bookmark a page to keep it in this browser.')+'</div>';
 document.body.append(dialog);
 const input=dialog.querySelector('input'),list=dialog.querySelector('.matches'),tabs=[...dialog.querySelectorAll('.findtabs button')],counter=dialog.querySelector('.found-count');
 const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0640\u064b-\u065f\u0670]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^a-z0-9\u0621-\u064a]+/g,' ').trim();
 let saved=new Set(),items=[],filter=0,loaded=false;
 try{saved=new Set(JSON.parse(localStorage.getItem('ha:saved')||'[]'))}catch{}
 const store=()=>{try{localStorage.setItem('ha:saved',JSON.stringify([...saved]))}catch{dialog.querySelector('.findfoot').textContent=t('الحفظ متاح حتى مغادرة الصفحة فقط.','Bookmarks last only until you leave this page.')}};
 function show(){
  if(!loaded)return;
  const q=clean(input.value),terms=q.split(/ +/);
  let hits=items.filter(i=>(!filter||(filter===4?saved.has(i.path):filter===i.kind))&&terms.every(x=>i.key.includes(x)));
  if(q)hits.sort((a,b)=>Number(b.name.includes(q))-Number(a.name.includes(q)));
  counter.textContent=q||filter?t('عدد النتائج ','Results · ')+hits.length:t('ابدأ من هنا','Start here');
  list.replaceChildren();
  if(!hits.length){list.textContent=filter===4&&!saved.size?t('اضغط علامة الحفظ بجوار أي نتيجة لإضافتها هنا.','Use the bookmark beside any result to add it here.'):t('جرّب كلمات أقل أو اختر الكل.','Try fewer words or choose All.');return}
  for(const item of hits){
   const row=document.createElement('div'),link=document.createElement('a'),kind=document.createElement('small'),pin=document.createElement('button');
   kind.textContent=names[item.kind];link.href=home+item.path;link.append(kind,document.createTextNode(item.title));
   pin.type='button';pin.innerHTML=mark;
   const refresh=()=>{pin.setAttribute('aria-pressed',saved.has(item.path));pin.title=(saved.has(item.path)?t('إزالة من المحفوظات','Remove bookmark'):t('حفظ','Save'))+' · '+item.title;pin.setAttribute('aria-label',pin.title)};
   refresh();
   pin.onclick=()=>{saved.has(item.path)?saved.delete(item.path):saved.add(item.path);store();refresh();if(filter===4){show();tabs[4].focus()}};
   link.onclick=()=>dialog.close();
   row.append(link,pin);list.append(row);
  }
 }
 async function open(){
  if(dialog.open)return;
  const menu=header.querySelector('[data-menu-button][aria-expanded=true]');if(menu)menu.click();
  dialog.showModal();input.focus();input.select();
  if(loaded){show();return}
  counter.textContent=t('جارٍ التحميل…','Loading…');
  try{
   const response=await fetch('/CV/assets/directory.json?v=1');
   if(!response.ok)throw Error();
   items=(await response.json()).map(([path,kind,en,arabic,tags])=>({path,kind,title:t(arabic,en),name:clean(en+' '+arabic),key:clean([en,arabic,path,tags].join(' '))}));
   loaded=true;show();
  }catch{counter.textContent=t('تعذر تحميل البحث. أعد فتح النافذة للمحاولة.','Search unavailable. Reopen to retry.')}
 }
 btn.onclick=open;
 dialog.querySelector('.findline button').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}};
 input.oninput=show;
 input.onkeydown=e=>{if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();const a=list.querySelector('a');if(a){if(e.key==='Enter')a.click();else a.focus()}}};
 tabs.forEach((b,i)=>b.onclick=()=>{filter=i;tabs.forEach(x=>x.setAttribute('aria-pressed',b===x));show()});
 document.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.isComposing||e.target.closest('input,textarea,select,[contenteditable]'))return;
  if(e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')){e.preventDefault();open()}
 });
 const top=document.createElement('button');top.type='button';top.className='back-up';top.hidden=true;
 top.setAttribute('aria-label',t('أعلى الصفحة','Back to top'));top.innerHTML=icon('<path d="M5 12l7-7 7 7M12 5v15"/>');
 top.onclick=()=>{window.scrollTo({top:0,behavior:'instant'});header.querySelector('a').focus({preventScroll:true})};document.body.append(top);
 const scroll=()=>{top.hidden=window.scrollY<850};window.addEventListener('scroll',scroll,{passive:true});scroll();
})();
