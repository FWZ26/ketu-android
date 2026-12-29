'use strict';
function click(id){const node=($('mask').hidden?document:$('sheet')).querySelector('[data-a="'+id+'"]');if(!node)throw Error('missing '+id);node.click()}
function assert(cond,msg){if(!cond)throw Error(msg)}
function openEdit(j){click('view:'+j.uid);click('edit:'+j.uid)}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const cardFor=j=>document.querySelector('[data-job="'+j.uid+'"]');
function pointer(node,name,x=40,y=350){
 node.dispatchEvent(new PointerEvent('pointer'+name,{bubbles:true,isPrimary:true,clientX:x,clientY:y}))
}
function touch(node,name,y=0){
 const ev=new Event('touch'+name,{bubbles:true,cancelable:true});
 ev.touches=name==='end'?[]:[{clientX:60,clientY:y}];
 node.dispatchEvent(ev)
}
function pull(){
 const area=document.querySelector('.title');
 touch(area,'start',50);touch(area,'move',160);touch(area,'end')
}
async function run(){
if(location.hash!=='#empty'){
 click('example');$('raw').value+='\n'+sample+'\nA2121234\n地址：大学城北地铁站\n年级：初三\n科目：英语\n次数：每周两次，每次2小时\n薪资：120元/h';
 click('parse');assert(draft.length===3&&!draft[1].take,'parse');click('commit');assert(JSON.parse(data).jobs.length===2,'dedupe');
 const a=state.jobs[0],b=state.jobs[1];openEdit(b);$('min').value=25;$('km').value=4.5;click('save');assert($('cards').firstChild.dataset.job===b.uid,'sort');
 click('filter');$('max').value=30;click('apply');assert($('cards').children.length===1,'filter');click('filter');click('reset');
 click('star:'+b.uid);click('tab:2');assert($('cards').children.length===1,'star');
 click('tab:3');click('backup');window.restoreText(exported);click('merge');assert(state.jobs.length===2,'merge');
 click('tab:3');$('origin').value='广州大学正门';click('prefs');click('confirmPrefs');$('key').value='0'.repeat(32);$('consent').checked=true;click('activate');click('tab:0');pull();
 const waitNext=()=>new Promise(resolve=>setTimeout(resolve,440));
 const route=(time,to,extra={})=>window.routeResult(req[0],{min:time,km:4.5,changes:0,when:'模拟查询',walk:320,lines:'样例',from:req[3],to,...extra});
 assert(req[4]==='示例区春风大道'&&req[6]==='','road reaches native bridge');
 const options=[{name:'春风大道东段',lat:23.13,lon:113.2},{name:'春风大道西段',lat:23.12,lon:113.1}];
 route(33,options[0].name,{approximate:true,options});
 await waitNext();
 assert(req[4]==='大学城北地铁站','continues automatically');route(25,req[4]);
 assert(b.min===25&&T.net(b)>84&&T.net(b)<85,'route');
 assert(!busy&&$('cards').innerText.includes('估算至 春风大道东段'),'estimate shown');
 openEdit(a);click('choose:1');assert(JSON.parse(req[6]).name==='春风大道西段','manual override');route(20,options[1].name,{approximate:true});
 assert(a.address==='示例区春风大道'&&a.min===20&&a.route.options.length===2,'preserve source and choices');
 assert($('cards').firstChild.dataset.job===a.uid,'resort after correction');
 click('star:'+a.uid);assert(!data.includes('春风大道西段')&&!JSON.parse(data).jobs[0].route,'route stays in memory');
 if(location.hash==='#queries'){
  click('tab:1');$('raw').value='DEMO999991\n地址：星河广场附近\n年级：高一\n薪资：110/h\nDEMO999992\n地址：南村\n年级：初三\n薪资：120/h\nDEMO999993\n年级：初一\n科目：数学\n薪资：80/h';
  click('parse');assert($('main').innerText.includes('自动刷新一次')&&!$('auto'),'auto enabled');
  const before=requests.length;click('commit');assert(req[4]==='星河广场附近'&&total===4,'new rows first');
  window.routeResult(req[0],{error:'终点未匹配'});await waitNext();assert(req[4]==='南村','continues after no result');
  route(37,'南村',{approximate:true});await waitNext();
  assert(req[4]===a.address&&JSON.parse(req[6]).name===options[1].name,'import keeps chosen location');
  route(19,options[1].name);await waitNext();assert(req[4]===b.address,'refresh previous jobs too');route(24,b.address);
  assert(!busy&&requests.length-before===4&&!requests.includes(''),'one update per eligible job');
  const first=state.jobs[0];click('map:'+first.uid);assert(req[4]==='星河广场附近','single query');
  click('cancel');route(90,'无效');assert(!first.min,'cancel ignores stale result');
  openEdit(first);click('calculate');assert(req[4]==='星河广场附近','editor query');route(21,'星河广场',{approximate:true});
  assert(first.min===21&&!first.error,'retry cleared error');
 }
 if(location.hash==='#overlap'){
  const before=requests.length;
  pull();assert(busy&&total===2,'initial run');
  click('tab:1');$('raw').value='DEMO300001\n地址：星河广场\n年级：小学\n薪资：90/h';
  click('parse');click('commit');assert(busy&&total===3,'append during refresh');
  route(23,options[1].name);await waitNext();
  assert(req[4]==='星河广场'&&req[6]==='','new job next');route(25,'星河广场');await waitNext();
  assert(req[4]===b.address,'resume queued job');route(29,b.address);
  assert(!busy&&requests.length-before===3,'do not duplicate pending jobs');
  click('tab:3');$('slot').value='10:30';click('prefs');click('tab:0');pull();
  route(17,'星河广场');await waitNext();assert(JSON.parse(req[6]).name===options[1].name,'time change keeps chosen location');click('cancel');
  click('tab:3');$('city').value='佛山';$('code').value='0757';click('prefs');assert(!a.choice,'city change drops location')
 }
 if(['#compare','#compact','#compareSmall','#status','#filter','#third','#smart','#dark','#pairs','#inquiry','#map','#rules','#metro','#exclude','#darkSmall','#nightDetail'].includes(location.hash)){
  Object.assign(a,{id:'KT236018',address:'番禺区春风大道',time:'周六下午、周日上午 · 每次 2 小时',lo:130,hi:140});
  Object.assign(a.route,{to:'春风大道东段',walk:310,changes:0});
  Object.assign(b,{id:'KT236029',time:'周三、周五晚 · 每次 1.5 小时',duration:1.5,lo:150,hi:150,min:32,km:7.3,star:false,status:'已联系'});
  Object.assign(b.route,{walk:640,changes:1,min:32,km:7.3,to:b.address});
  const c={...T.parse('KT236032\n地址：海珠区江南西站\n年级：五年级\n科目：语文\n次数：周六上午，每周一次，每次2小时\n薪资：165元/h'),uid:uid(),min:43,km:10.8,route:{changes:0,walk:480,min:43,km:10.8}};
  const d={...T.parse('KT236034\n地址：越秀区东山口\n年级：高三\n科目：数学\n薪资：150元/h'),uid:uid()};
  state.jobs.push(c,d);render();
  click('quick:near');assert($('cards').children.length===1,'quick commute filter');
  click('quick:direct');assert($('cards').children.length===2,'direct bus');
  click('quick:pending');assert($('cards').children.length===1&&cardFor(d),'unknown time filter');
  click('quick:all');click('find');$('query').value='天河';$('query').dispatchEvent(new Event('input',{bubbles:true}));
  click('hideFind');assert($('cards').children.length===4,'reset active search');
  click('stage:'+c.uid);click('setStage:1');assert(JSON.parse(data).jobs[2].status==='已联系','change stage');click('undo');
  if(['#smart','#dark','#pairs','#inquiry','#map','#rules','#metro','#exclude','#darkSmall','#nightDetail'].includes(location.hash)){
   a.choice=null;
   const start='113.37,23.05',pointA='113.38,23.063',pointB='113.39,23.069';
   const leg={name:'地铁4号线（黄村方向）',type:'地铁线路',stop:'大学城北'};
   Object.assign(a.route,{legs:[leg],lines:leg.name,destination:pointA,origin:start});
   Object.assign(b.route,{legs:[{name:'公交383路'},leg],lines:'公交383路 → '+leg.name,destination:pointB,origin:start});
   Object.assign(c.route,{legs:[{name:'公交270路'}],lines:'公交270路',destination:'113.27,23.09',origin:start});
   b.time='周六晚上 · 每次 1.5 小时';
   render();
   click('quick:metro');assert($('cards').children.length===2&&cardFor(a).innerText.includes('地铁直达'),'metro filter');
   click('filter');$('metro').value='地铁直达且步行短';click('apply');
   assert($('cards').children.length===1&&cardFor(a),'short direct metro');click('filter');click('reset');
   click('tab:3');$('subjects').value='英语、物理';$('grades').value='初三、高一';
   $('goal').value=95;$('walk').value=500;$('exclude').value='全职、住家';click('saveSmart');
   assert(JSON.parse(data).goal===95&&pref.walk===500,'save preferences');
   if(['#dark','#darkSmall','#nightDetail'].includes(location.hash)){
    for(const x of ['深色','浅色','跟随系统','深色']){
     $('theme').value=x;$('theme').dispatchEvent(new Event('change',{bubbles:true}));
     assert(night===(x==='深色')&&night===isDark()&&JSON.parse(data).theme===x,'theme and bars')
    }
   }
   if(location.hash!=='#rules')click('tab:0');
   if(location.hash==='#smart'){
    click('reasons:'+a.uid);assert($('sheet').innerText.includes('物理')&&$('sheet').innerText.includes('步行短'),'explained score')
   }
   if(location.hash==='#metro'){click('filter');$('metro').value='地铁直达且步行短'}
   if(location.hash==='#pairs'){
    click('pairs');assert($('sheet').querySelectorAll('.pair').length===1,'pairs from visible list');
    click('pairLocate');assert(placeArgs[3]===d.address,'pair lookup for missing point');
    window.placeResult(placeArgs[0],{destination:'113.31,23.10',to:'东山口站',approximate:true});
    assert(Planner.point(d)&&!d.min&&!transferArgs,'pair lookup separate from transit');click('close');
    click('multi');click('pick:'+a.uid);click('pick:'+b.uid);click('selectedPairs');
    assert(!transferArgs&&$('sheet').innerText.includes('同站')&&$('sheet').innerText.includes('周六'),'offline pair');
    click('reverse:0');assert(transferArgs[2]===pointB&&transferArgs[3]===pointA,'reverse direction');
    window.transferResult(transferArgs[0],null);assert($('trip0').innerText.includes('未查到'),'transfer retry');
    click('transfer:0');assert(transferArgs[2]===pointA&&transferArgs[3]===pointB,'forward direction');
    const old=transferArgs[0];click('close');click('selectedPairs');window.transferResult(old,{min:88});assert(!$('trip0').innerText,'ignore previous sheet');
    click('transfer:0');window.transferResult(transferArgs[0],{min:14,km:2.1,walk:410,lines:'地铁4号线',when:'模拟时刻'});
    assert($('trip0').innerText.includes('14 分钟')&&a.min===20,'transfer kept separate')
   }
   if(location.hash==='#map'){
    click('overview');assert(!mapPayload&&!placeArgs&&!consented,'consent required');
    click('agreeOverview');click('locate');const first=placeArgs[0];assert(placeArgs[3]===d.address,'only missing locations');
    click('close');window.placeResult(first,{destination:pointA});assert(!mapPayload&&!d.match,'cancel lookup');
    click('overview');click('agreeOverview');click('locate');
    window.placeResult(placeArgs[0],{destination:'113.31,23.10',to:'东山口站',approximate:true});
    assert(mapPayload.rows.length===4&&mapPayload.origin===start&&!d.min&&!JSON.stringify(mapPayload).includes(a.raw),'map points only');
    click('star:'+d.uid);assert(!data.includes('113.31'),'no persisted coordinates');
    click('quick:metro');click('overview');assert(mapPayload.rows.length===2,'filtered map');
    window.selectOnMap(b.uid);assert(viewing===b,'open selected job');click('close');click('quick:all');
    openEdit(d);$('address').value='新地址';click('save');assert(!Planner.point(d),'clear edited point');
    click('overview')
   }
   if(location.hash==='#exclude'){
    click('tab:1');$('raw').value='KT399991\n地址：番禺区万博\n年级：初一\n科目：语文\n薪资：100/h\n要求：住家老师';
    click('parse');assert($('main').innerText.includes('导入后隐藏'),'preview exclusion');click('commit');
    const hidden=state.jobs[0];assert(busy&&total===4&&!cardFor(hidden)&&req[4]!==hidden.address,'skip excluded in refresh');
    click('cancel');click('toggleExcluded');assert(cardFor(hidden)&&$('cards').children.length===1,'only excluded');
    click('toggleExcluded');click('tab:3');$('exclude').value='';click('saveSmart');click('tab:0');assert(cardFor(hidden),'remove rule restores');
    click('tab:3');$('exclude').value='住家';click('saveSmart');click('tab:0');click('toggleExcluded')
   }
   if(['#inquiry','#nightDetail'].includes(location.hash)){
    a.note='私人笔记';click('view:'+a.uid);click('contactCopy');
    assert(copied.includes(a.id)&&!copied.includes(b.id)&&!copied.includes(a.note)&&!copied.includes(state.origin),'copy correct job only');
    const input=$('inquiry');input.parentElement.open=true;
    input.value+=' 我周末可以上课。';click('contactCopy');assert(copied===input.value,'edited inquiry');$('sheet').scrollTop=$('sheet').scrollHeight
   }
   if(location.hash==='#darkSmall'){
    click('tab:2');assert(document.querySelector('.mast .title').scrollWidth<=document.querySelector('.mast').clientWidth,'favorites header fits');
    click('tab:0')
   }
  }
  if(location.hash==='#status')click('stage:'+a.uid);
  if(location.hash==='#filter')click('filter');
  if(location.hash==='#compact')assert(cardFor(c).getBoundingClientRect().bottom<=$('nav').getBoundingClientRect().top,'three complete cards above nav');
  if(['#compare','#compareSmall','#third'].includes(location.hash)){
   click('multi');click('pick:'+a.uid);assert(document.querySelector('[data-a=compare]').disabled,'need two');
   click('pick:'+b.uid);if(location.hash==='#third')click('pick:'+d.uid);
   click('compare');
   const table=$('comparison');
   assert(table.innerText.includes('1 小时 20 分')&&table.innerText.includes('¥520–560'),'week cost and earnings');
   assert(table.querySelector('tbody .best').innerText.includes('20'),'best known commute');
   if(location.hash!=='#third')assert(table.scrollWidth-table.clientWidth<=2,'pair fits display');
   else assert(table.scrollWidth>table.clientWidth&&table.innerText.includes('待查'),'scroll comparison');
   click('jobCopy:'+a.uid);assert(copied===a.id,'copy id');
   click('close');assert(multi&&multi.ids.has(a.uid),'return to selection');click('compare')
  }
 }
 if(location.hash==='#review'||location.hash==='#cuts'){
  click('tab:1');$('raw').value='KT321001\n地址：番禺区春风大道\n年级：高二\n科目：数理化\n次数：每周两次，每次2小时\n薪资：130-140/h\nKT321002\n年级：初二\n科目：英语\n薪资：300元/次\nKT321003\n地址：示例区春风路\n年级：高一\n科目：物理\n次数：每周1次，每次1.5小时\n薪资：210元/次';
  click('parse');assert(draft.length===3&&!draft[1].address&&!draft[1].lo&&draft[2].lo===140,'no field mixing');
  click('review');assert(document.querySelectorAll('.preview').length===1&&$('take1'),'missing fields only');click('review');
  click('draft:0');$('note').value='保留之前的修改';click('save');
  click('cuts');const el=$('pieces');
  el.value=el.value.replace('---\nKT321003','KT321003');
  click('splitManual');assert(draft.length===2&&draft[0].note==='保留之前的修改','manual join preserves other edits');
  click('cuts');const pieces=$('pieces'),pos=pieces.value.indexOf('KT321003');
  pieces.setSelectionRange(pos,pos);click('insertCut');assert($('pieceCount').innerText==='3 单','corrected boundary');
  click('splitManual');assert(draft.length===3&&!draft[1].address&&draft[2].address==='示例区春风路','manual split');
  if(location.hash==='#cuts')click('cuts')
 }
 if(location.hash==='#detail')click('view:'+a.uid);
 if(location.hash==='#touch'){
  const card=cardFor(a), title=card.querySelector('.job-title'), address=card.querySelector('.location');
  assert(title.offsetWidth<card.offsetWidth*.8&&title.offsetHeight<42,'title tap area too large');
  for(const el of [card,address,card.querySelector('.num'),card.querySelector('.schedule'),card.querySelector('.money'),card.querySelector('.bottom')]){
   el.click();assert($('mask').hidden,'tap outside title opened sheet')
  }
  card.querySelector('.view').click();assert(viewing===a&&!editing,'view button');window.back();
  title.click();assert(viewing===a&&!editing,'title opens detail');click('close');
  pointer(address,'down');pointer(address,'move',42,380);await wait(510);
  assert(!editing,'scroll should cancel');pointer(address,'up');
  pointer(title,'down');pointer(title,'move',45,381);pointer(title,'up');
  title.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));assert(!viewing,'swipe over title cannot open detail');
  pointer(address,'down');await wait(510);pointer(address,'up');
  assert(editing===a&&feedback===1,'long press address to edit');
  $('mask').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
  assert(editing===a,'ignore release click');
  $('note').value='未保存';window.back();assert(!$('discard').hidden,'dirty guard');
  click('keep');assert($('note').value==='未保存','discard cancelled');
  click('delete');click('keepJob');assert($('note').value==='未保存'&&editing===a,'cancel deletion preserves changes');
  click('close');click('discard');
  pointer(title,'down');await wait(510);pointer(title,'up');
  title.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
  assert(editing===a&&!viewing,'long press on title');click('close');
  pointer(card,'down');pointer(card,'cancel');await wait(510);assert(!editing,'cancelled touch');
  const star=card.querySelector('.star');pointer(star,'down');await wait(510);pointer(star,'up');
  star.click();assert(!editing&&!viewing&&!a.star,'independent star');
  click('multi');const loc=cardFor(a).querySelector('.location');pointer(loc,'down');await wait(510);pointer(loc,'up');loc.click();
  assert(!editing&&multi.ids.has(a.uid),'multi taps only select');window.back();
  assert(!multi,'back exits selection')
 }
 if(location.hash==='#manage'){
  click('filter');$('fg').value='初三';click('apply');click('multi');click('pickAll');assert(multi.ids.size===1,'filtered selection');
  click('bulkEdit');click('applyBulk');assert($('toast').textContent.includes('至少'),'empty rejected');
  $('lo').value=140;$('hi').value=120;click('applyBulk');assert($('toast').textContent.includes('不能低于'),'invalid rates rejected');
  $('hi').value=150;$('note').value='周末问';$('status').value='已联系';click('applyBulk');
  const rows=JSON.parse(data).jobs;
  assert(!multi&&rows[0].lo===100&&rows[1].status==='已联系'&&rows[1].note==='周末问'&&rows[1].subject==='英语','filtered batch edit');
  assert(state.jobs[1].route&&state.jobs[1].min===25,'unrelated edit retains route');
  click('undo');assert(state.jobs[1].lo===120,'undo edit');
  click('filter');click('reset');click('multi');click('pickAll');click('bulkDelete');click('close');
  assert(state.jobs.length===2&&multi.ids.size===2,'cancel batch deletion');
  click('bulkDelete');click('remove:'+a.uid);assert(JSON.parse(data).jobs.length===0,'batch delete');click('undo');
  assert(JSON.parse(data).jobs.length===2,'undo deletion');
  openEdit(b);click('delete');click('remove:'+b.uid);assert(JSON.parse(data).jobs.length===1,'single delete');click('undo');
  click('multi');click('pickAll');click('bulkStar');assert(!state.jobs.some(x=>x.star),'unstar');click('undo');
  click('multi');click('pick:'+b.uid);click('bulkEdit');$('address').value='珠江新城';click('applyBulk');
  assert(!state.jobs[1].min&&!state.jobs[1].route&&state.jobs[0].min===20,'changed address resets only one');click('undo');
  click('multi');click('pickAll')
 }
 if(location.hash==='#bulk'){click('multi');click('pickAll');click('bulkEdit');$('status').value='已联系';$('note').value='周末电话确认'}
 if(location.hash==='#refresh'){
  click('multi');click('pick:'+a.uid);pull();
  assert(busy&&!multi&&JSON.parse(req[6]).name===options[1].name,'selected point reused');
  window.routeResult(req[0],{error:'网络异常'});assert(!busy&&a.min===20&&a.route&&a.error,'failed refresh keeps route');
  click('multi');click('pick:'+a.uid);pull();route(18,options[1].name);
  assert(a.min===18&&!a.error&&a.route.options.length===2,'single refresh restored');
  pull();assert(busy&&total===2,'refresh all');openEdit(b);$('min').value=31;click('save');
  route(19,options[1].name);await waitNext();
  assert(!busy&&b.min===31&&!b.route,'manual edit while queued');
  const q=$('query');q.value='英语';q.dispatchEvent(new Event('input',{bubbles:true}));
  pull();assert(!busy&&b.min===31,'skip manual on filtered refresh');
  q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));
  const hero=document.querySelector('.hero');touch(hero,'start',70);touch(hero,'move',120);touch(hero,'end');assert(!busy,'short pull');
  touch(hero,'start',70);touch(hero,'move',176);assert(!$('pull').hidden,'pull hint');touch(hero,'end');assert(busy&&total===1,'pull to refresh');
  openEdit(a);$('subject').value='数学';route(16,options[1].name);click('save');
  assert(a.min===16&&a.route&&a.subject==='数学','save does not overwrite response');
  pull();openEdit(a);$('address').value='大学城南';click('save');route(55,options[1].name);
  assert(!a.min&&!a.route&&!busy&&a.address==='大学城南','ignore stale route after edit');
  pull();const token=req[0];click('cancel');pull();window.routeResult(token,{min:88});assert(!a.min&&busy,'stale after restart');route(27,a.address);
  assert(!busy&&a.min===27&&!a.choice&&!req[6]&&b.min===31,'new search no stale point')
 }
 if(location.hash==='#preview'){click('tab:1');$('raw').value=sample+'\n'+sample;click('parse')}
 if(location.hash==='#edit'){openEdit(a);document.querySelector('.choices').open=true}
 if(location.hash==='#settings')click('tab:3');
}
assert(document.documentElement.scrollWidth<=innerWidth,'overflow');
clearTimeout(timer);$('toast').textContent='';
document.title='PASS';parent.postMessage('PASS','*');
}
run().catch(err=>parent.postMessage('FAIL '+err.message,'*'));
