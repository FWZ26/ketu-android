'use strict';
const fs=require('fs');
fs.mkdirSync('tests/tmp',{recursive:true});
for(const f of ['parser.js','style.css','app.js'])fs.copyFileSync('assets/'+f,'tests/tmp/'+f);
fs.writeFileSync('tests/tmp/index.html',fs.readFileSync('assets/index.html','utf8').replace('<script src="parser','<script src="mock.js"></script><script src="parser').replace('</body>','<script src="smoke.js"></script></body>'));
fs.writeFileSync('tests/tmp/mock.js',`let data='',savedKey=false,req,exported,requests=[];
window.Android={load:()=>data,save:s=>{data=s;return true},signature:()=>'测试签名',configured:()=>savedKey,configure:k=>savedKey=!!k,route:(...args)=>{req=args;requests.push(args[4])},exportFile:(a,b)=>exported=b};
onerror=msg=>parent.postMessage('FAIL '+msg,'*');
onunhandledrejection=ev=>parent.postMessage('FAIL '+ev.reason.message,'*');`);
fs.writeFileSync('tests/tmp/smoke.js',`function click(id){const node=document.querySelector('[data-a="'+id+'"]');if(!node)throw Error('missing '+id);node.click()}
function assert(cond,msg){if(!cond)throw Error(msg)}
async function run(){
if(location.hash!=='#empty'){
 click('example');$('raw').value+='\\n'+sample+'\\nA2121234\\n地址：大学城北地铁站\\n年级：初三\\n科目：英语\\n次数：每周两次，每次2小时\\n薪资：120元/h';
 click('parse');assert(draft.length===3&&!draft[1].take,'parse');click('commit');assert(JSON.parse(data).jobs.length===2,'dedupe');
 const a=state.jobs[0],b=state.jobs[1];click('edit:'+b.uid);$('min').value=25;$('km').value=4.5;click('save');assert($('cards').firstChild.dataset.a==='edit:'+b.uid,'sort');
 click('filter');$('max').value=30;click('apply');assert($('cards').children.length===1,'filter');click('filter');click('reset');
 click('star:'+b.uid);click('tab:2');assert($('cards').children.length===1,'star');
 click('tab:3');click('backup');window.restoreText(exported);click('merge');assert(state.jobs.length===2,'merge');
 click('tab:3');$('origin').value='广州大学正门';click('prefs');click('confirmPrefs');$('key').value='0'.repeat(32);$('consent').checked=true;click('activate');click('tab:0');click('batch');
 const waitNext=()=>new Promise(resolve=>setTimeout(resolve,440));
 const route=(time,to,extra={})=>window.routeResult(req[0],{min:time,km:4.5,changes:0,when:'模拟查询',walk:320,lines:'样例',from:req[3],to,...extra});
 assert(req[4]==='示例区春风大道'&&req[6]==='','road reaches native bridge');
 const options=[{name:'春风大道东段',lat:23.13,lon:113.2},{name:'春风大道西段',lat:23.12,lon:113.1}];
 route(33,options[0].name,{approximate:true,options});
 await waitNext();
 assert(req[4]==='大学城北地铁站','continues automatically');route(25,req[4]);
 assert(b.min===25&&T.net(b)>84&&T.net(b)<85,'route');
 assert(!busy&&$('cards').innerText.includes('估算至 春风大道东段'),'estimate shown');
 click('edit:'+a.uid);click('choose:1');assert(JSON.parse(req[6]).name==='春风大道西段','manual override');route(20,options[1].name,{approximate:true});
 assert(a.address==='示例区春风大道'&&a.min===20&&a.route.options.length===2,'preserve source and choices');
 assert($('cards').firstChild.dataset.a==='edit:'+a.uid,'resort after correction');
 click('star:'+a.uid);assert(!data.includes('春风大道西段')&&!JSON.parse(data).jobs[0].route,'route stays in memory');
 if(location.hash==='#queries'){
  click('tab:1');$('raw').value='DEMO999991\\n地址：星河广场附近\\n年级：高一\\n薪资：110/h\\nDEMO999992\\n地址：南村\\n年级：初三\\n薪资：120/h\\nDEMO999993\\n年级：初一\\n科目：数学\\n薪资：80/h';
  click('parse');assert($('auto').checked&&!$('main').innerText.includes('地址待确认'),'auto enabled');
  click('commit');assert(req[4]==='星河广场附近','raw nearby query');
  window.routeResult(req[0],{error:'终点未匹配'});await waitNext();assert(req[4]==='南村','continues after no result');
  route(37,'南村',{approximate:true});assert(!busy&&!requests.includes(''),'blank skipped');
  const first=state.jobs[0];click('map:'+first.uid);assert(req[4]==='星河广场附近','single query');
  click('cancel');route(90,'无效');assert(!first.min,'cancel ignores stale result');
  click('edit:'+first.uid);click('calculate');assert(req[4]==='星河广场附近','editor query');route(21,'星河广场',{approximate:true});
  assert(first.min===21&&!first.error,'retry cleared error');
 }
 if(location.hash==='#preview'){click('tab:1');$('raw').value=sample+'\\n'+sample;click('parse')}
 if(location.hash==='#edit'){click('edit:'+a.uid);document.querySelector('.choices').open=true}
 if(location.hash==='#settings')click('tab:3');
}
assert(document.documentElement.scrollWidth<=innerWidth,'overflow');
clearTimeout(timer);$('toast').textContent='';
document.title='PASS';parent.postMessage('PASS','*');
}
run();
`);
for(const view of ['home','preview','empty','edit','settings','queries']){
 fs.writeFileSync('tests/tmp/'+view+'.html',`<!DOCTYPE html><html><head><title>pending</title><script>onmessage=ev=>document.title=ev.data</script></head><body style="margin:0"><iframe width="390" height="844" style="border:0" src="index.html#${view}"></iframe></body></html>`)
}
