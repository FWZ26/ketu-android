const test=require('node:test'), assert=require('node:assert/strict'), T=require('../app/src/main/assets/parser');
const s='DEMO000001\n地址：示例区春风大道\n年级：高一\n科目：数理化\n次数：一周两次，周三和周五晚上，每次两小时\n薪资：100-120/h\n要求：课后整理错题';
const m='【编号】A122338\n【上课地点】广州大学城北站\n【年级】初三\n【科目】英语\n【时间】每周2次，每次1.5小时\n【薪资】一次300元\n【要求】不限';
test('微信原文',()=>{
 const j=T.parse(s);
 assert.deepEqual([j.lo,j.hi,j.id,j.duration,j.count,j.grade,j.subject,j.address],[100,120,'DEMO000001',2,2,'高一','数学、物理、化学','示例区春风大道']);
 assert.ok(T.coarse(j.address));assert.equal(j.raw,s)
});
test('批量和括号',()=>{
 const list=T.split(s+'\n\n'+m+'\n'+s).map(T.parse);
 assert.equal(list.length,3);const j=list[1];
 assert.deepEqual([j.lo,j.hi,j.duration,j.count,j.subject,j.id,j.address],[200,200,1.5,2,'英语','A122338','广州大学城北站']);
 assert.equal(T.duplicate(list[2],list.slice(0,2)),'重复');assert.equal(T.duplicate({...list[0],id:'X',raw:'X'},[list[0]]),'相似')
});
test('无编号也可拆分',()=>assert.equal(T.split([s,s].map(x=>x.slice(11)).join('\n')).length,2));
test('时薪单位不作为授课时长',()=>assert.equal(T.parse('薪资：120元一小时').duration,0));
test('按 1h 标价',()=>assert.deepEqual(T.parsePay('150/1h',2),[150,150]));
for(const [p,d,lo,hi] of [['200元/2h',0,100,100],['120元一小时',0,120,120],['一次300，两小时',0,150,150],['面议',0,0,0],['100-120元每小时',0,100,120],['180/次',1.5,120,120],['200',0,0,0],['130元/h',0,130,130],['150元/小时',0,150,150],['130元/次',0,0,0]]){
 test('薪资 '+p,()=>assert.deepEqual(T.parsePay(p,d),[lo,hi]))
}
test('综合时薪及地址精度',()=>{
 assert.equal(T.net({duration:2,lo:110,min:15}),88);assert.equal(T.net({duration:2,lo:150,min:60}),75);assert.equal(T.net(T.parse(s)),0);
 assert.ok(!T.coarse('南村万博地铁站'));assert.ok(T.coarse('番禺区'));assert.ok(!T.coarse('珠江花园小区'))
});
test('批量按编号独立识别，缺项不能从相邻订单补齐',()=>{
 const original=Array.from({length:120},(_,i)=>[
  'ZS'+(26000000+i),i%3?'地址：示例区第'+i+'路':'','年级：'+(i%2?'高二':'初一'),
  i%5?'科目：'+(i%2?'数理化':'英语'):'','次数：每周2次，每次1.5小时',
  i%4?'薪资：'+(120+i)+'/h':'','要求：第'+i+'组，英语四级以上'
 ].filter(Boolean).join('\n'));
 const parts=T.split(original.join('\r\n'));
 assert.deepEqual(parts,original);
 parts.map(T.parse).forEach((j,i)=>{
  assert.equal(j.id,'ZS'+(26000000+i));
  assert.equal(j.address,i%3?'示例区第'+i+'路':'');
  assert.equal(j.subject,i%5?(i%2?'数学、物理、化学':'英语'):'');
  assert.equal(j.lo,i%4?120+i:0);
  assert.equal(j.count,2);assert.equal(j.duration,1.5)
 })
});
test('一行多单、短编号、不同格式括号',()=>{
 const cases=[
  ['编号：GZ001 地址：甲地 年级：高二 薪资：120/h 编号：GZ002 地址：乙地 年级：初三 薪资：150/h','GZ001','GZ002'],
  ['KT90000001 地址：甲地 年级：高二 薪资：120/h KT90000002 地址：乙地 年级：初三 薪资：150/h','KT90000001','KT90000002'],
  ['【家教单号：A0367】\n【地址】甲地\n年级：高二\n薪资：120/h\n【单号：B0122】\n地址：乙地\n年级：初三\n薪资：150/h','A0367','B0122']
 ];
 for(const [raw,a,b] of cases){
  const jobs=T.split(raw).map(T.parse);
  assert.deepEqual(jobs.map(j=>[j.id,j.address,j.grade,j.lo]),[[a,'甲地','高二',120],[b,'乙地','初三',150]]);
  assert.ok(!jobs[0].raw.includes(b))
 }
});
test('无编号的年级先于地址，缺字段也不串单',()=>{
 const text='地址：甲地\n年级：高二\n薪资：130元/h\n年级：初一\n地址：乙地\n薪资：80元/h';
 assert.deepEqual(T.split(text).map(T.parse).map(j=>[j.grade,j.address,j.lo]),[['高二','甲地',130],['初一','乙地',80]]);
 const rows=T.split('年级：初一\n科目：语文\n薪资：80/h\n\n年级：三年级\n科目：英语\n薪资：75/h').map(T.parse);
 assert.deepEqual(rows.map(j=>[j.subject,j.lo]),[['语文',80],['英语',75]])
});
test('空行、多个时间字段和补充区域不应造成过度分单',()=>{
 const raw='【编号】AB12345\n【所在区域】天河区\n【地址】华师地铁站\n\n年级科目：初二数学\n上课时间：周六14:00-16:00\n次数：每周1次\n课酬：260元/次\n信息费：200';
 const jobs=T.split(raw).map(T.parse);
 assert.equal(jobs.length,1);
 const j=jobs[0];
 assert.deepEqual([j.id,j.lo,j.duration,j.count,j.subject],['AB12345',130,2,1,'数学'])
});
test('空格、表情、分号、完整小学年级和缺少单位的报价',()=>{
 const a=T.parse('📍地址: 海珠区客村地铁站；年级: 小学五年级；科目: 数英；频率: 每周两次，每次一个半小时；薪资: 120元/小时；要求: 耐心');
 assert.deepEqual([a.address,a.grade,a.duration,a.subject,a.lo],['海珠区客村地铁站','小学五年级',1.5,'数学、英语',120]);
 const b=T.parse('上课地点 天河区华师地铁站附近\n年级科目 高二物理\n上课时间 周六下午 14:00-16:00 每周1次\n薪酬 260元/次');
 assert.deepEqual([b.address,b.grade,b.subject,b.duration,b.count,b.lo],['天河区华师地铁站附近','高二','物理',2,1,130]);
 assert.ok(T.missing(T.parse('薪资：200')).includes('时薪'))
});
test('手动分隔不再启用自动分单',()=>{
 assert.deepEqual(T.manualSplit('年级：初一\n年级：初二\n---\n\n地址：甲地\n---\n'),['年级：初一\n年级：初二','地址：甲地'])
});
test('无编号连续两单，338 种字段顺序、缺项和间隔组合',()=>{
 const a=['地址：甲路','年级：高一','科目：物理','薪资：130元/h'];
 const b=['地址：乙路','年级：初二','科目：语文','薪资：90元/h'];
 const formats=['0123','1023','1203','2013','2103','0213','103','013','123','023','012','201','120'];
 const format=(fields,order)=>[...order].map(k=>fields[k]).join('\n');
 for(const gap of ['\n','\n\n'])for(const left of formats)for(const right of formats){
  const orders=[format(a,left),format(b,right)];
  assert.deepEqual(T.split(orders.join(gap)),orders)
 }
});
test('带分单小标题的消息与同一单内的字段编号',()=>{
 const messages=['第一单\n地址：甲地\n年级：初一\n薪资：120/h','第二单\n科目：数学\n地址：乙地\n薪资：100/h'];
 assert.deepEqual(T.split(messages.join('\n')),messages);
 const numbered='1.年级：初三\n2.薪资：100/h\n3.地点：甲地';
 assert.deepEqual(T.split(numbered),[numbered])
});
