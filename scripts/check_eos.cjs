'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {settle,span}=require('../assets/js/eos-core.js');
const near=(a,b,m)=>assert.ok(Math.abs(a-b)<0.006,`${m||''} ${a} != ${b}`),line=(r,k)=>r.lines.find(l=>l.key===k);
const base={start:'2020-01-01',end:'2024-12-31',basic:3000};
let r=settle(base);near(r.years,5);near(r.net,10500);assert.deepEqual(r.service,{years:5,months:0,days:0});
// Leap years do not inflate whole years of service.
near(settle({...base,start:'2006-01-01',end:'2025-12-31',basic:5000}).net,70000);
// One full year qualifies, one day less does not.
near(settle({...base,start:'2025-01-01',end:'2025-12-31'}).net,2100);
r=settle({...base,start:'2025-01-01',end:'2025-12-30'});near(r.net,0);assert.ok(r.notes.includes('underYear'));
// Resignation and employer termination give the same gratuity; an Article 61 dismissal gives none.
near(settle({...base,reason:'employer'}).net,10500);r=settle({...base,reason:'dismissal',noticeOn:true});near(r.net,0);assert.equal(line(r,'notice'),undefined);
// Part year.
near(settle({...base,start:'2023-01-01',end:'2024-07-01'}).net,3000/30*21*(1+183/366));
// Leave: known balance, calculated from hire, from return, and negative.
near(line(settle({...base,leaveOn:true,leaveDays:12.5}),'leave').amount,1250);
near(line(settle({...base,leaveOn:true,leaveMode:'calc',taken:95}),'leave').days,10);
near(line(settle({...base,end:'2026-12-31',leaveOn:true,leaveMode:'calc',leaveFrom:'return',lastReturn:'2026-01-01'}),'leave').days,28);
near(line(settle({...base,end:'2026-12-31',after5:30,leaveOn:true,leaveMode:'calc',leaveFrom:'return',lastReturn:'2026-01-01'}),'leave').days,30);
r=settle({...base,leaveOn:true,leaveMode:'calc',taken:120});near(line(r,'leave').amount,0);assert.ok(r.notes.includes('negativeLeave'));
// Salary uses basic plus allowances; gratuity does not.
r=settle({...base,salaryOn:true,salaryDays:14,allowances:1500});near(line(r,'salary').amount,2100);near(line(r,'gratuity').amount,10500);
// Notice: 60 days once two years are complete, 30 before, signed by who owes it.
near(line(settle({...base,noticeOn:true,noticeServed:45}),'notice').amount,1500);
near(line(settle({...base,noticeOn:true,noticeMode:'employee',noticeServed:0}),'notice').amount,-6000);
assert.equal(settle({...base,start:'2024-01-02'}).required,30);assert.equal(settle({...base,start:'2022-12-31'}).required,60);assert.equal(settle({...base,start:'2023-01-01'}).required,30);
near(line(settle({...base,noticeOn:true,noticeServed:90}),'notice').amount,0);
// Extras and deductions; switched-off sections never count.
near(settle({...base,extraOn:true,ticket:1200,other:300,deductOn:true,deductions:500}).net,11500);
near(settle({...base,ticket:1200,deductions:500,leaveDays:50,salaryDays:9}).net,10500);
near(settle({...base,excludedDays:365}).net,8400);
assert.ok(settle({...base,start:'2024-09-01',deductOn:true,deductions:50}).notes.includes('negativeNet'));
for(const bad of [{start:''},{end:'2019-01-01'},{basic:''},{basic:0},{eosDays:20},{leaveOn:true,leaveDays:''},{leaveOn:true,leaveMode:'calc',leaveFrom:'return'},{start:'2021-02-30'}])assert.throws(()=>settle({...base,...bad}),JSON.stringify(bad));
assert.deepEqual(span('2023-04-02','2027-01-15'),{years:3,months:9,days:13});
for(const l of ['en','ar']){const s=fs.readFileSync(path.join(__dirname,`../${l}/tools/end-of-service-calculator.html`),'utf8');assert.match(s,/connect-src 'none'/);assert.doesNotMatch(s,/type="file"/);}
const ui=fs.readFileSync(path.join(__dirname,'../assets/js/eos.js'),'utf8');assert.doesNotMatch(ui,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|sendBeacon|innerHTML/);
console.log('PASS: gratuity, leap years, eligibility, exit reason, leave, salary, notice, extras, deductions, invalid inputs and privacy.');
