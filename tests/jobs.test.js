'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const Jobs=require('../app/src/main/assets/jobs'),Tutor=require('../app/src/main/assets/parser');
const job=Object.freeze({...Tutor.parse('A999999\n地址：示例区春风大道\n年级：高一\n科目：数理化\n薪资：100-120/h'),note:'旧备注',min:24,km:4.5,route:{to:'春风大道东'},choice:{point:{name:'春风大道东'}}});
test('刷新已查询和待查家教，跳过手填、缺地址和不再考虑的记录',()=>{
 const pending={...job,min:0,km:0,route:null};
 const rows=[job,pending,{...job,status:'已失效'},{...job,status:'不考虑'},{...job,address:' '},{...job,route:null},{...pending,km:4},{...pending,min:20}];
 assert.deepEqual(Jobs.eligible(rows),[job,pending])
});
test('选中范围遵循收藏、搜索与筛选条件',()=>{
 const f={max:30,grade:'高',subject:'数学',lo:90,status:'全部状态'};
 assert.ok(Jobs.matches(job,false,'a999',f));
 assert.ok(!Jobs.matches(job,true,'',f));
 assert.ok(!Jobs.matches(job,false,'',{...f,max:23}));
 assert.ok(!Jobs.matches(job,false,'',{...f,pending:true}));
 assert.ok(Jobs.matches({...job,star:true},true,'旧备注',f))
});
test('批量留空、追加备注和收藏不会清空原值或候选地点',()=>{
 const patch=Jobs.patch({grade:' ',time:'',favorite:'收藏',note:' 复查 ',count:'3',duration:'1.5',lo:'150'});
 const next=Jobs.changes(job,patch);
 assert.deepEqual(next,{note:'旧备注 · 复查',star:true,count:3,duration:1.5,lo:150,hi:150});
 assert.equal(job.note,'旧备注');assert.deepEqual(Jobs.patch({favorite:'取消收藏'}),{star:false})
});
test('统一地址只重置地址实际变化的记录',()=>{
 const patch=Jobs.patch({address:' 示例区春风大道 '});
 assert.deepEqual(Jobs.changes(job,patch),{address:job.address});
 const edits=Jobs.changes(job,{address:'大学城站'});
 assert.deepEqual(edits,{address:'大学城站',min:0,km:0,route:null,choice:null,match:null,error:''})
});
test('禁止空改动、错误价格和无效课时',()=>{
 for(const patch of [{},{subject:'  '},{hi:'140'},{lo:'0'},{lo:'150',hi:'120'},{count:'2.3'},{duration:'-1'},{count:'abc'}])assert.throws(()=>Jobs.patch(patch));
 assert.deepEqual(Jobs.patch({lo:'135',hi:'160'}),{lo:135,hi:160})
});
test('比较周通勤和周收入时保留未知项',()=>{
 const j={...job,count:2,duration:1.5,route:{changes:0}};
 assert.equal(Jobs.weekMinutes(j),96);assert.equal(Jobs.weekPay(j),300);
 assert.equal(Jobs.weekPay(j,j.hi),360);assert.ok(Jobs.direct(j));
 assert.equal(Jobs.weekMinutes({...j,count:0}),0);assert.ok(!Jobs.direct({...j,route:null}))
});
