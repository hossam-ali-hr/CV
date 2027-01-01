for(const view of document.querySelectorAll('.pay-view')){
  const select=view.querySelector('select')
  const update=()=>{
    // Illustrative defaults match the salary planner. Round midpoint to cents first.
    const mid=Math.round(350000*1.25**(Number(select.value)-1))
    const amounts=[mid,Math.round(mid*0.8),Math.round(mid*1.2)]
    view.querySelectorAll('strong,b').forEach((out,i)=>{
      out.textContent=(amounts[i]/100).toLocaleString('en-US',{maximumFractionDigits:2})
    })
    view.style.setProperty('--position',((select.value-1)/7*62)+'%')
  }
  select.addEventListener('change',update)
  update()
}
