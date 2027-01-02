const assert=require('node:assert/strict'),c=require('../assets/js/hub-core.js')
const P=(i,o,d='2026-12-01',id='A1')=>({'Employee ID':id,Date:d,In:i,Out:o}),day={start:450,end:930,grace:10}
// Times
assert.equal(c.clock('07:30'),450);assert.equal(c.clock('7:30:15'),450);assert.equal(c.clock('7:30 PM'),1170);assert.equal(c.clock('12:05 am'),5)
assert.equal(c.clock(.3125),450);assert.equal(c.clock(46357.3125),450);assert(Number.isNaN(c.clock('25:00')));assert(Number.isNaN(c.clock('')));assert(Number.isNaN(c.clock('13:00 pm')))
assert.equal(c.day(46357),'2026-12-01');assert.equal(c.day(46357.9),'2026-12-01');assert.equal(c.day('2026-02-30'),'');assert.equal(c.day('01/12/2026'),'')
// Attendance: both grace rules, boundaries, early exit, overtime floor
const one=(r,o=day)=>c.punches([r],o)[0]
assert.equal(one(P('07:54','16:20')).late,14);assert.equal(one(P('07:54','16:20'),{...day,mode:'full'}).late,24)
assert.equal(one(P('07:40','15:30')).late,0);assert.equal(one(P('07:40','15:30'),{...day,mode:'full'}).late,0)
assert.equal(one(P('07:30','15:00')).early,30);assert.equal(one(P('07:30','15:50'),{...day,floor:30}).extra,0);assert.equal(one(P('07:30','16:00'),{...day,floor:30}).extra,30)
for(const [i,o,code] of [['','15:00','in'],['07:00','','out'],['','','both'],['x','15:00','time'],['15:30','07:30','order']])assert.equal(one(P(i,o)).code,code)
assert.deepEqual(c.punches([P('07:30','15:30'),P('07:30','15:30')],day).map(r=>r.code),['dup','dup'])
assert.equal(one(P('07:30','15:30','bad')).code,'date')
const night={start:1320,end:360,grace:10};let n=one(P('22:15','06:30'),night);assert.deepEqual([n.late,n.extra,n.early],[5,30,0])
n=one(P('00:30','05:30'),night);assert.deepEqual([n.late,n.early],[140,30])
// Payroll
const E=(id,basic,status='Active')=>({'Employee ID':id,Name:id,'Basic QAR':basic,Status:status})
const R=(id,basic,net,paid,x={})=>({'Employee ID':id,'Basic QAR':basic,'Allowances QAR':0,'Overtime QAR':0,'Absence cut QAR':0,'Leave cut QAR':0,'Other adjustments QAR':0,'Net pay QAR':net,'Paid QAR':paid,...x})
const p=c.payroll([R('1',100,100,100),R('2',100,90,90),R('3',100,100,80),R('4',100,100,null),R('5',100,100,100),R('9',100,100,100),R('6',120,120,120),R('7',50,50,50,{'Paid share of month':.5})],[E('1',100),E('2',100),E('3',100),E('4',100),E('5',100,'Left'),E('6',100),E('7',100),E('8',100)])
assert.deepEqual(p.rows.map(r=>r.codes.join()),['','net','under','unpaid','left','unknown','basic','','absent'])
assert.deepEqual([p.gaps,p.pairs,p.absent,p.review],[20,7,1,7])
assert.deepEqual(c.payroll([R('1',.1,.3,.3,{'Allowances QAR':.2})],[E('1',.1)]).rows[0].codes,[])
// Structure
const M=(id,m)=>({'Employee ID':id,'Manager ID':m});assert.deepEqual(c.lines([M('a',''),M('b','a'),M('c','b'),M('d','x'),M('e','f'),M('f','e'),M('g','e')]).map(r=>r.depth),[1,2,3,-2,-1,-1,-1])
// Budget: independent sums
let b=c.budget({gross:1000,basic:600,count:3,raise:10,raiseMonth:4,hires:2,rate:500,month:7,extra:50})
assert.equal(b.raises,540);assert.equal(b.recruits,6000);assert.equal(b.total,12000+540+6000+50);assert.equal(Math.round(b.rows.reduce((s,r)=>s+r[4],0)),18540)
assert.equal(c.budget({gross:1000,basic:600,count:3,basis:'gross',raise:10}).raises,1200)
// Keywords
const S=[['إكسل|Excel'],['الرواتب|Payroll'],['نظام حماية الأجور|WPS','Wage protection system'],['علاقات الموظفين|Employee relations']]
let m=c.match('Advanced EXCEL, wage protection system','Excel, WPS and payroll. 5+ years','',S);assert.deepEqual([m.found,m.items.length,m.years],[2,3,5])
m=c.match('خبرة في الرواتب وعلاقات الموظفين','مطلوب خبرة في علاقات الموظفين ورواتب','',S);assert.deepEqual([m.found,m.items.length],[2,2])
assert.equal(c.match('خبره في الأجور','الاجور','الأُجور',S).found,1)
assert.equal(c.match('Javascript','Java','Java',S).found,0)
// Audit: claims need evidence
const a=c.audit([{area:0,level:4,evidence:''},{area:0,level:4,evidence:'log'},{area:1,level:1,critical:true},{area:1,level:0},{area:1,level:2,due:'2026-01-01'}],'2027-01-02')
assert.deepEqual([a.rated,a.score,a.bare,a.overdue,a.area(0),a.plan[0].level],[4,Math.round(5*100/12),1,1,67,1])
console.log('Hub calculations passed')
