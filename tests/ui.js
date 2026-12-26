'use strict';
const fs=require('fs');
fs.mkdirSync('tests/tmp',{recursive:true});
for(const f of ['parser.js','style.css','app.js'])fs.copyFileSync('assets/'+f,'tests/tmp/'+f);
fs.writeFileSync('tests/tmp/index.html',fs.readFileSync('assets/index.html','utf8').replace('<script src="parser','<script src="mock.js"></script><script src="parser').replace('</body>','<script src="smoke.js"></script></body>'));
fs.writeFileSync('tests/tmp/mock.js',`let data='',savedKey=false,req,exported;
window.Android={load:()=>data,save:s=>{data=s;return true},signature:()=>'测试签名',configured:()=>savedKey,configure:k=>savedKey=!!k,route:(...args)=>req=args,exportFile:(a,b)=>exported=b};
onerror=msg=>parent.postMessage('FAIL '+msg,'*');`);
fs.writeFileSync('tests/tmp/smoke.js',`function click(id){const node=document.querySelector('[data-a="'+id+'"]');if(!node)throw Error('missing '+id);node.click()}
function assert(cond,msg){if(!cond)throw Error(msg)}
if(location.hash!=='#empty'){
 click('example');$('raw').value+='\\n'+sample+'\\nA2121234\\n地址：大学城北地铁站\\n年级：初三\\n科目：英语\\n次数：每周两次，每次2小时\\n薪资：120元/h';
 click('parse');assert(draft.length===3&&!draft[1].take,'parse');click('commit');assert(JSON.parse(data).jobs.length===2,'dedupe');
 const a=state.jobs[0],b=state.jobs[1];click('edit:'+b.uid);$('min').value=25;$('km').value=4.5;click('save');assert($('cards').firstChild.dataset.a==='edit:'+b.uid,'sort');
 click('filter');$('max').value=30;click('apply');assert($('cards').children.length===1,'filter');click('filter');click('reset');
 click('star:'+b.uid);click('tab:2');assert($('cards').children.length===1,'star');
 click('tab:3');click('backup');window.restoreText(exported);click('merge');assert(state.jobs.length===2,'merge');
 click('tab:3');$('origin').value='广州大学正门';click('prefs');click('confirmPrefs');$('key').value='0'.repeat(32);$('consent').checked=true;click('activate');click('tab:0');click('batch');
 assert(req[4]==='大学城北地铁站','coarse');window.routeResult(req[0],{min:25,km:4.5,changes:0,when:'测试',walk:320,lines:'样例',from:req[3],to:req[4]});
 assert(b.min===25&&T.net(b)>84&&T.net(b)<85,'route');assert(!JSON.parse(data).jobs[1].route,'route stays in memory');cancel();render();
 if(location.hash==='#preview'){click('tab:1');$('raw').value=sample+'\\n'+sample;click('parse')}
 if(location.hash==='#edit')click('edit:'+b.uid);
 if(location.hash==='#settings')click('tab:3');
}
assert(document.documentElement.scrollWidth<=innerWidth,'overflow');
clearTimeout(timer);$('toast').textContent='';
document.title='PASS';parent.postMessage('PASS','*');
`);
for(const view of ['home','preview','empty','edit','settings']){
 fs.writeFileSync('tests/tmp/'+view+'.html',`<!DOCTYPE html><html><head><title>pending</title><script>onmessage=ev=>document.title=ev.data</script></head><body style="margin:0"><iframe width="390" height="844" style="border:0" src="index.html#${view}"></iframe></body></html>`)
}
