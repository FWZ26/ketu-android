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
run();
