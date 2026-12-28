(() => {
 const host=document.querySelector('[data-review]');
 if(!host)return;
 const questions=JSON.parse(document.querySelector('#review-data').textContent);
 const t=(a,b)=>document.documentElement.lang==='ar'?a:b;
 const choices=[t('لم نطبّق ذلك','Not in place'),t('أحيانًا أو غير متأكد','Sometimes or unsure'),t('نعم، بانتظام','Yes, consistently')];
 const answers=questions.map(()=>null);
 let index=0;
 const button=(id,txt)=>'<button type="button" class="button" data-action="'+id+'">'+txt+'</button>';
 function draw(move=true){
  const done=answers.filter(v=>v!==null).length;
  if(index<questions.length){
   const [name,q]=questions[index];
   host.innerHTML='<div class="review-line"><b>'+name+'</b><span>'+t('السؤال ','Question ')+(index+1)+' / '+questions.length+'</span></div>'+
    '<progress max="'+questions.length+'" value="'+done+'" aria-label="'+t('إجابات مكتملة','Completed answers')+'"></progress>'+
    '<h2 tabindex="-1">'+q+'</h2><div class="options">'+choices.map((s,i)=>'<button type="button" data-answer="'+i+'" aria-pressed="'+(answers[index]===i)+'">'+s+'</button>').join('')+'</div>'+
    '<div class="tray">'+(index?button('prev',t('السابق','Previous')):'')+button('next',index===questions.length-1?t('اعرض خطة العمل','Show action plan'):t('التالي','Next'))+'</div>';
   host.querySelector('[data-action=next]').disabled=answers[index]===null;
  }else{
   const rows=questions.map(([name,q,action,check,url],i)=>({name,action,check,url,v:answers[i]})).sort((a,b)=>a.v-b.v);
   const gaps=rows.filter(row=>row.v!==2).length;
   host.innerHTML='<h2 tabindex="-1">'+t('خطة المراجعة','Review plan')+'</h2><p>'+
    (gaps?t('ابدأ بالمجالات التي تحتاج متابعة. عددها ','Start with the areas that need follow-up. Total: ')+gaps:t('أشرت إلى انتظام الخطوات الست. اختبر عينة للتأكد من استمرارها.','You reported consistent checks in all six areas. Test a sample to confirm they still hold.'))+'</p>'+
    '<div class="tray">'+button('print',t('طباعة أو حفظ PDF','Print or save PDF'))+button('prev',t('تعديل الإجابات','Edit answers'))+button('reset',t('مسح والبدء من جديد','Clear and restart'))+'</div>'+
    rows.map(r=>'<section class="plan-row"><small>'+choices[r.v]+'</small><h3>'+r.name+'</h3><p>'+r.action+'</p><p><b>'+t('علامة الإنجاز','Completion check')+' · </b>'+r.check+'</p><a href="'+r.url+'" target="_blank" rel="noopener">'+t('افتح المورد المرتبط','Open related resource')+' ↗</a></section>').join('');
  }
  if(move){host.querySelector('h2').focus({preventScroll:true});host.scrollIntoView({block:'start'})}
 }
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-answer')){
   answers[index]=Number(b.dataset.answer);
   host.querySelectorAll('[data-answer]').forEach(x=>x.setAttribute('aria-pressed',x===b));
   host.querySelector('progress').value=answers.filter(v=>v!==null).length;
   host.querySelector('[data-action=next]').disabled=false;return;
  }
  switch(b.dataset.action){
   case 'prev':index--;break;
   case 'next':if(answers[index]===null)return;index++;break;
   case 'reset':index=0;answers.fill(null);break;
   case 'print':window.print();return;
   default:return;
  }
  draw();
 });
 draw(false);
})();
