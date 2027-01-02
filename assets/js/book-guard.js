// Central-directory preflight before SheetJS. Also limit each decoded worksheet.
(()=>{
'use strict'
const fail=()=>{throw Error('bookLimit')}
const MiB=1024*1024
async function bytes(file){
 if(!file||!file.size||file.size>20*MiB||!/[.]xlsx$/i.test(file.name))fail()
 const buf=await file.arrayBuffer(),data=new DataView(buf)
 const u16=i=>data.getUint16(i,true),u32=i=>data.getUint32(i,true)
 const last=data.byteLength-22
 let end=last
 if(end<0||u32(0)!==0x04034b50)fail()
 while(end>=Math.max(0,last-65535)&&(u32(end)!==0x06054b50||end+u16(end+20)!==last))end--
 if(end<Math.max(0,last-65535)||u16(end+4)||u16(end+6))fail()
 let p=u32(end+16),expanded=0
 const count=u16(end+10),names=new Set(),decoder=new TextDecoder()
 if(!count||count>2000||count!==u16(end+8)||p+u32(end+12)!==end)fail()
 for(let i=0;i<count;i++){
  if(p+46>end||u32(p)!==0x02014b50||(u16(p+8)&1)||![0,8].includes(u16(p+10)))fail()
  const length=u16(p+28),name=decoder.decode(new Uint8Array(buf,p+46,length)).toLowerCase()
  expanded+=u32(p+24)
  if(expanded>128*MiB||names.has(name)||name.includes('..')||name.startsWith('/')||name.includes('vbaproject.bin'))fail()
  names.add(name)
  p+=46+length+u16(p+30)+u16(p+32)
 }
 if(p!==end||!names.has('xl/workbook.xml')||!names.has('[content_types].xml'))fail()
 return buf
}
function bounds(X,wb){
 let total=0
 for(const sheet of Object.values(wb.Sheets)){
  if(!sheet?.['!ref'])continue
  const {e}=X.utils.decode_range(sheet['!ref'])
  total+=(e.r+1)*(e.c+1)
  if(!Number.isSafeInteger(total)||e.r>=100000||e.c>=256||total>4000000)fail()
 }
 return wb
}
async function run(path,file,pack=buf=>buf){
 const buf=await bytes(file)
 return new Promise((resolve,reject)=>{
  const worker=new Worker(path)
  const finish=()=>{clearTimeout(timer);worker.terminate()}
  const timer=setTimeout(()=>{finish();reject(Error('bookLimit'))},30000)
  worker.onerror=worker.onmessageerror=()=>{finish();reject(Error('read'))}
  worker.onmessage=e=>{
   finish()
   const d=e.data
   if(d.result)resolve(d.result)
   else reject(Object.assign(Error(d.error||'read'),{error:d.error,sheet:d.sheet}))
  }
  try{worker.postMessage(pack(buf),[buf])}catch(e){finish();reject(e)}
 })
}
globalThis.BookGuard=Object.freeze({bounds,run})
})()
