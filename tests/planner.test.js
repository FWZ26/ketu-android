'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('../app/src/main/assets/planner'),T=require('../app/src/main/assets/parser');
const input='KT90000001\n地址：示例区梧桐街道春风大道\n年级：高二\n科目：数理化\n次数：一周两次，周六上午和周天下午一次两小时\n薪资：110-125/h\n要求：希望女老师辅导错题';
const job=T.parse(input);
const leg={name:'地铁3号线（体育西路方向）',type:'地铁',stop:'番禺广场'};
const route={destination:'113.38,23.01',changes:0,lines:leg.name,walk:420,legs:[leg]};
const a={...job,route,min:22};
const b={...job,id:'KT000002',time:'星期六晚上',route:{...route,destination:'113.39,23.01'}};
const p=P.preferences({subjects:'数学、英语',grades:'初三，高二',exclude:' 住家\n女老师、线上，XX；ＡBC',walk:450});
test('句子中按字面匹配排除词，支持多种分隔符、全角及大小写，忽略私人笔记',()=>{
 assert.deepEqual(P.excluded({...a,note:'XX'},p),['女老师']);
 assert.deepEqual(P.excluded({raw:'ABC线上辅导'},p),['线上','ＡBC']);
 assert.deepEqual(P.excluded(a,P.preferences({})),[])
});
test('本地推荐用综合时薪下限、通勤、地铁和偏好归一化评分',()=>{
 const score=j=>P.rank(j,p,T.net(j)),near=score(a);
 assert.ok(near.score>score({...a,min:55}).score);
 assert.equal(near.features.length,5);
 assert.equal(P.rank(a,P.preferences({grades:'高中'}),T.net(a)).features.at(-1).value,5);
 assert.deepEqual(near.features.slice(2).map(x=>x.value),[10,5,5]);
 assert.equal(score(job).group,1);
 assert.equal(score({...a,status:'已接单'}).group,2);
 assert.equal(score({...a,status:'不考虑'}).group,3);
 assert.ok(score({...a,min:1,lo:1000}).score<=100);
 assert.equal(P.rank(job,P.preferences({}),0).score,0)
});
test('地铁直达与公交接驳、步行缺失分开判断',()=>{
 const direct=P.metro(a,420);
 assert.ok(direct.direct&&direct.short);
 assert.equal(direct.stop,leg.stop);
 const mixed=P.metro({route:{changes:1,legs:[leg,{name:'公交3路'}]}},800);
 assert.ok(mixed.has&&!mixed.direct&&!mixed.short&&!mixed.stop);
 assert.ok(!P.metro({route:{lines:'302路',changes:0}},800).has);
 assert.ok(!P.metro({route:{lines:'地铁接驳专线4路（地铁大学城南站）',changes:0}},800).has);
 assert.ok(!P.metro({route:{lines:'303路（地铁体育西站方向）',changes:0}},800).has);
 assert.ok(P.metro({route:{lines:'广佛线',changes:0}},800).direct);
 assert.ok(P.metro({route:{lines:'地铁4号线 → 381路',changes:1}},800).has)
});
test('多条微信导入的文案独立，缺项才补问，不包含私人地址和备注',()=>{
 const [one,two]=T.split(input+'\nKT227722\n地址：示例广场\n年级：初一\n科目：英语').map(T.parse);
 const message=P.message({...one,note:'私人信息'});
 assert.match(message,/KT90000001 高二 数学、物理、化学/);
 assert.match(message,/附近的地铁站或小区/);
 assert.doesNotMatch(message,/初一|英语|示例广场|KT227722|春风大道|私人信息|课酬标准|每次时长|每周次数|具体上课时间/);
 assert.match(P.message(two),/KT227722 初一 英语.*具体上课时间.*课酬标准/);
 assert.doesNotMatch(P.message(two),/KT90000001|高二|数学/)
});
test('匹配坐标优先使用用户选择，丢弃无效点，识别尚无公交方案的地点',()=>{
 assert.equal(P.point({...a,choice:{point:{lat:23,lon:113}}}).point,'113,23');
 assert.equal(P.point({match:route}).point,route.destination);
 for(const s of ['','113,NaN','23,113','0,0','<b>113,23','1,2,3'])assert.equal(P.coord(s),null)
});
test('顺路候选按直线范围、同站同线筛选，避免把一周一次当周一',()=>{
 const pair=P.pairCandidates([a,b])[0];
 assert.equal(pair.sameStop,leg.stop);
 assert.deepEqual(pair.shared,['六']);
 assert.ok(pair.km>1&&pair.km<1.1);
 assert.deepEqual(P.pairCandidates([{...a,time:'一周一次'},{...b,time:'周一'}])[0].shared,[]);
 const far={...b,route:{...route,destination:'113.43,23.01'}};
 assert.equal(P.pairCandidates([a,far]).length,1);
 assert.ok(P.pairCandidates([a,{...far,route:{destination:far.route.destination}}],25,true)[0].far);
 assert.match(P.message({...a,time:'每周一次，每次两小时'}),/具体上课时间/);
 assert.equal(P.pairCandidates([a,{...far,route:{destination:far.route.destination}}]).length,0);
 assert.equal(P.pairCandidates([a,{...b,status:'已失效'}]).length,0);
 assert.equal(P.pairCandidates([a,{...b,route:{...route,destination:'113.49,23.01'}}]).length,0);
 assert.equal(P.pairCandidates([a,{...b,route:null}])[0].km,null);
 assert.equal(P.pairCandidates(Array.from({length:50},(_,n)=>({...a,id:String(n)}))).length,25)
});
