const test=require('node:test'), assert=require('node:assert/strict'), T=require('../assets/parser');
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
