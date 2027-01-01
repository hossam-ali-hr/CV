for(const form of document.querySelectorAll('[data-case]')){
  form.hidden=false
  const ar=document.documentElement.lang==='ar'
  const format=new Intl.NumberFormat(ar?'ar-QA':'en',{maximumFractionDigits:2})
  const number=x=>format.format(x)
  function update(){
    const fields=[...form.querySelectorAll('input')]
    const [a,b,c,d]=fields.map(f=>f.valueAsNumber)
    const kind=form.dataset.case
    let values
    if(fields.every(f=>f.validity.valid)){
      if(kind==='0' && c<=b && b<=a){
        const percent=x=>number(x*100)+'%'
        values=[percent(c/b),percent(c/a)+' – '+percent((c+a-b)/a)]
      }
      if(kind==='1') values=[number((b-a)*c),number(b*(d-c))]
      if(kind==='2' && c<=a+b+d) values=[number(a+b+d-c),number(b+d-c)]
    }
    form.querySelectorAll('bdi').forEach((el,i)=>el.textContent=values?values[i]:'—')
    form.querySelector('small').hidden=!!values
  }
  form.addEventListener('input',update)
  form.addEventListener('reset',()=>setTimeout(update,0))
  form.addEventListener('submit',e=>e.preventDefault())
  update()
}
