/* Fictional workforce used by the dashboard and its previews. Same 440 invented employees on every load. */
(()=>{
'use strict';
const day=864e5,add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
function sample(){
 let s=20261231;const R=()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0),((s^s>>>14)>>>0)/4294967296),pick=a=>a[R()*a.length|0];
 const asof=new Date(2026,11,31),cos=[['Company A',118],['Company B',92],['Company C',80],['Company D',62],['Company E',50],['Company F',38]];
 const mix=[['Operations','Facilities','Facilities','HR and Admin','Finance'],['Hospitality','Hospitality','Hospitality','Finance','Sales'],['Facilities','Facilities','Operations','IT'],['Sales','Operations','Finance'],['Operations','Sales','IT'],['Hospitality','Sales'],['HR and Admin','Finance','IT']];
 const jobs={Operations:['Driver','Supervisor','Storekeeper'],Facilities:['Technician','Cleaner','Security guard'],Hospitality:['Waiter','Cook','Receptionist'],'HR and Admin':['HR Officer','Admin Assistant'],Finance:['Accountant','Cashier'],Sales:['Sales Executive','Merchandiser'],IT:['IT Technician']};
 const emps=[],leaves=[],docs=[],pay=[],budget={};let n=0;
 cos.forEach(([c,k],ci)=>{budget[c]=k+[6,3,5,-2,4,1,2][ci];
  for(let i=0;i<k+Math.round(k*.12);i++){n++;const gone=i>=k,dept=pick(mix[ci]),job=pick(jobs[dept]);
   const join=add(asof,-(gone?420+(R()*1500|0):R()<.16?20+(R()*340|0):380+(R()*3000|0))),exit=gone?add(asof,-(5+(R()*355|0))):null;
   const basic=dept==='Finance'||dept==='IT'||dept==='HR and Admin'?3500+(R()*70|0)*100:1200+(R()*26|0)*100,alw=Math.round(basic*(.2+R()*.3)/50)*50;
   const id='E'+String(n).padStart(3,'0'),y=(asof-join)/day/365,bal=Math.round(R()*26*10)/10;
   const e={id,name:'موظف '+String(n).padStart(3,'0'),nameEn:'Employee '+String(n).padStart(3,'0'),co:c,dept,job,join,exit,stat:gone?'Left':'Active',yrs:y,bal,lq:bal*basic/30,eos:y>=1?basic/30*21*y:0,tk:R()*1600};emps.push(e);
   if(gone)continue;
   for(let q=0;q<2;q++)if(R()<.62){const st=new Date(2026,R()<.45?5+(R()*3|0):R()*12|0,1+(R()*27|0)),t=R()<.62?'Annual':pick(['Sick','Sick','Casual','Unpaid','Compassionate']),d=t==='Annual'?7+(R()*17|0):t==='Casual'?1+(R()*2|0):2+(R()*8|0);leaves.push({id,type:t,start:st,end:add(st,d-1)})}
   if(R()<.05){const st=add(asof,5+(R()*40|0));leaves.push({id,type:'Annual',start:st,end:add(st,14)})}
   for(const t of['QID','Health card','Employment contract',...(job==='Driver'?['Driving licence']:[]),...(dept==='Hospitality'?['Food handler card']:[])]){const left=R()<.035?-(1+(R()*40|0)):5+(R()*690|0);docs.push({id,name:e.name,co:c,dept,type:t,exp:add(asof,left),left,own:'PRO',alert:left<0?'Expired':left<=30?'Urgent':left<=90?'Plan':'Valid'})}
   const ot=R()<.34?Math.round(basic/240*1.25*(4+R()*30)):0,cut=R()<.07?Math.round((basic+alw)/30*(1+(R()*3|0))):0;pay.push({id,co:c,dept,bas:basic,alw,ot,cut,adj:0,net:basic+alw+ot-cut})
  }});
 // Keep a reproducible set of non-overlapping leave intervals within employment.
 const joined=new Map(emps.map(e=>[e.id,e.join])),until=new Map()
 const validLeaves=leaves.sort((a,b)=>a.start-b.start).filter(l=>{
  if(l.start<joined.get(l.id)||l.start<=until.get(l.id))return false
  until.set(l.id,l.end);return true
 })
 return{sample:true,asof,emps,leaves:validLeaves,docs,pay,budget,month:new Date(2026,11,1)}
}
/* month-by-month movement for the small previews */
function movement(D){
 const y=D.asof.getFullYear();
 return [...Array(12)].map((_,m)=>{const a=new Date(y,m,1),b=new Date(y,m+1,0),inM=d=>d&&d>=a&&d<=b;
  return{close:D.emps.filter(e=>e.join<=b&&(!e.exit||e.exit>=b)).length,joins:D.emps.filter(e=>inM(e.join)).length,exits:D.emps.filter(e=>e.exit&&inM(add(e.exit,1))).length}});
}
window.WorkforceSample={create:sample,movement};
})();
